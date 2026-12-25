#!/usr/bin/env node

/** Generate per-image rack hook coordinates from transparent garment assets. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import ts from 'typescript';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_PATH = path.join(ROOT, 'lib/products-data.ts');
const OUTPUT_PATH = path.join(ROOT, 'lib/rack-hook-anchors.generated.json');
const ALPHA_THRESHOLD = 40;
const CURL_HALF_HEIGHT_PX = { metal: 34, wood: 40, 'black-clip': 54 };

const source = fs.readFileSync(DATA_PATH, 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    esModuleInterop: true,
  },
}).outputText;
const module = { exports: {} };
new Function('exports', 'require', 'module', compiled)(
  module.exports,
  createRequire(DATA_PATH),
  module,
);

const entries = new Map();
for (const collection of module.exports.AUDIENCE_COLLECTIONS) {
  for (const garment of collection.garments) {
    const image = garment.showcaseImage ?? garment.detailFrontImage ?? garment.views.front;
    if (!image) throw new Error(`${garment.id} has no rack image`);
    const imagePath = path.join(ROOT, 'public', image.replace(/^\//, ''));
    const metadata = await sharp(imagePath).metadata();
    if (!metadata.width || !metadata.height) throw new Error(`Could not read dimensions: ${image}`);
    if (!metadata.hasAlpha) throw new Error(`${image} has no alpha channel; normalize it before anchoring`);

    const { data, info } = await sharp(imagePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let apexY = -1;
    for (let y = 0; y < info.height && apexY < 0; y += 1) {
      for (let x = 0; x < info.width; x += 1) {
        if (data[(y * info.width + x) * info.channels + 3] > ALPHA_THRESHOLD) {
          apexY = y;
          break;
        }
      }
    }
    if (apexY < 0) throw new Error(`${image} has no pixels above alpha ${ALPHA_THRESHOLD}`);

    // Average the hook pixels in the first 2% below its apex; this avoids
    // treating a long transparent canvas margin as part of the hook region.
    const hookRegionEnd = Math.min(info.height, apexY + Math.ceil(info.height * 0.02));
    let xTotal = 0;
    let xCount = 0;
    for (let y = apexY; y < hookRegionEnd; y += 1) {
      for (let x = 0; x < info.width; x += 1) {
        if (data[(y * info.width + x) * info.channels + 3] > ALPHA_THRESHOLD) {
          xTotal += x;
          xCount += 1;
        }
      }
    }
    if (!xCount) throw new Error(`Could not find hook pixels in ${image}`);

    const hangerStyle = garment.hangerStyle ?? 'metal';
    const curlHalfHeight = CURL_HALF_HEIGHT_PX[hangerStyle];
    entries.set(garment.id, {
      image,
      naturalWidth: info.width,
      naturalHeight: info.height,
      aspect: Number((info.width / info.height).toFixed(6)),
      hookX: Number((xTotal / xCount / info.width).toFixed(6)),
      hookY: Number((Math.min(info.height - 1, apexY + curlHalfHeight) / info.height).toFixed(6)),
      apexY: Number((apexY / info.height).toFixed(6)),
      curlHalfHeight,
      hangerStyle,
      alphaThreshold: ALPHA_THRESHOLD,
    });
  }
}

const output = `${JSON.stringify(Object.fromEntries(entries), null, 2)}\n`;
if (process.argv.includes('--check')) {
  const current = fs.existsSync(OUTPUT_PATH) ? fs.readFileSync(OUTPUT_PATH, 'utf8') : '';
  if (current !== output) {
    console.error('Rack hook anchor data is stale. Run: node scripts/generate-rack-hook-anchors.mjs');
    process.exitCode = 1;
  } else {
    console.log(`Rack hook anchors are current (${entries.size} images).`);
  }
} else {
  fs.writeFileSync(OUTPUT_PATH, output);
  console.log(`Generated rack hook anchors for ${entries.size} images at lib/rack-hook-anchors.generated.json`);
}
