import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'public/assets/products/detail-hanger/mens-boss-polo.webp');
const destination = path.join(root, 'public/assets/products/showcase/mens-navy-polo-centered.webp');
const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const garment = Buffer.from(data);
const hanger = Buffer.alloc(data.length);

// Move the warm-coloured hanger to the centre of the collar.
for (let y = 0; y < 215; y++) {
  for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    const [r, g, b, alpha] = data.subarray(i, i + 4);
    if (!alpha || r < 65 || r - b < 13 || g - b < 7) continue;
    if (x >= 117) data.copy(hanger, (y * width + x - 117) * 4, i, i + 4);
    garment.fill(0, i, i + 4);
  }
}

// Restore the collar fabric where the original hanger crossed it.
for (let y = 145; y < 225; y++) {
  for (let x = 400; x < 550; x++) {
    const i = (y * width + x) * 4;
    const mirror = (y * width + 810 - x) * 4;
    const blend = Math.min(1, (x - 400) / 30, (225 - y) / 25, (550 - x) / 30);
    const a = garment[i + 3] / 255;
    const b = data[mirror + 3] / 255;
    const alpha = a * (1 - blend) + b * blend;
    for (let channel = 0; channel < 3; channel++) {
      garment[i + channel] = alpha
        ? Math.round((garment[i + channel] * a * (1 - blend) + data[mirror + channel] * b * blend) / alpha)
        : 0;
    }
    garment[i + 3] = Math.round(alpha * 255);
  }
}

await sharp(hanger, { raw: { width, height, channels: 4 } })
  .composite([{ input: garment, raw: { width, height, channels: 4 }, blend: 'over' }])
  .webp({ lossless: true })
  .toFile(destination);
