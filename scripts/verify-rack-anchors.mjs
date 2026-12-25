#!/usr/bin/env node

/** Browser-check hook anchors across every audience, carousel position and width. */
import fs from 'node:fs';
import { chromium } from 'playwright';

const BASE_URL = process.env.RACK_VERIFY_URL ?? 'http://localhost:3000';
const BASELINE_MODE = process.argv.includes('--before');
const WIDTHS = process.env.RACK_VERIFY_WIDTHS
  ? process.env.RACK_VERIFY_WIDTHS.split(',').map((value) => Number(value.trim())).filter(Number.isFinite)
  : [1440, 1280, 1024, 768, 390];
const anchors = JSON.parse(fs.readFileSync(new URL('../lib/rack-hook-anchors.generated.json', import.meta.url), 'utf8'));
const totals = new Map();
const failures = [];
const browser = await chromium.launch({ headless: true });

try {
  for (const width of WIDTHS) {
    const page = await browser.newPage({
      viewport: { width, height: 1000 },
      reducedMotion: 'reduce',
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await page.locator('#products').waitFor();
    await page.locator('#audience-rack').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const images = [...document.querySelectorAll('#audience-rack img.products-garment-img')];
      return images.length > 0 && images.every((img) => img.complete && img.naturalWidth > 0);
    });
    await page.waitForTimeout(500);

    const tabs = page.locator('#products [role="tab"]');
    for (let tabIndex = 0; tabIndex < await tabs.count(); tabIndex += 1) {
      const tab = tabs.nth(tabIndex);
      await tab.click();
      await page.waitForTimeout(180);
      const tabName = (await tab.innerText()).trim();
      const thumbnails = page.locator('#products .products-selector-item');

      for (let pageIndex = 0; pageIndex < await thumbnails.count(); pageIndex += 1) {
        if (!BASELINE_MODE && width >= 768 && pageIndex % 2 === 1) {
          await page.locator('#products button[aria-label="Next garment"]').click();
        } else {
          await thumbnails.nth(pageIndex).click();
        }
        await page.waitForFunction(() => {
          const images = [...document.querySelectorAll('#audience-rack img.products-garment-img')];
          return images.length > 0 && images.every((img) => img.complete && img.naturalWidth > 0);
        });
        await page.waitForTimeout(180);
        const measurements = await page.evaluate(({ anchors, baseline }) => {
          const oldRod = document.querySelector('.products-rail');
          const rod = baseline ? oldRod : document.querySelector('[data-rack-rod]');
          if (!rod) return { error: 'Rack rod was not found.' };
          const rodRect = rod.getBoundingClientRect();
          const rodY = rodRect.top + rodRect.height / 2;
          const images = baseline
            ? [...document.querySelectorAll('#audience-rack .products-garment-btn img.products-garment-img')]
            : [...document.querySelectorAll('#audience-rack img[data-garment]')];
          const items = images.map((image) => {
            const button = image.closest('.products-garment-btn');
            const id = baseline ? button?.id : image.dataset.garment;
            const anchor = anchors[id];
            const rect = image.getBoundingClientRect();
            let hookX = Number(image.dataset.hookX);
            let hookY = Number(image.dataset.hookY);
            if (baseline) {
              hookX = anchor?.hookX ?? 0.5;
              hookY = anchor?.hookY ?? 0;
              const boxWidth = image.offsetWidth;
              const boxHeight = image.offsetHeight;
              const aspect = image.naturalWidth / image.naturalHeight;
              const drawnWidth = Math.min(boxWidth, boxHeight * aspect);
              const drawnHeight = Math.min(boxHeight, boxWidth / aspect);
              const position = getComputedStyle(image).objectPosition;
              const verticalPosition = position.includes('bottom') ? 1 : position.includes('center') ? 0.5 : 0;
              const contentTop = rect.top + (boxHeight - drawnHeight) * verticalPosition;
              const hookPointY = contentTop + hookY * drawnHeight;
              return { id, left: rect.left, right: rect.right, offset: hookPointY - rodY };
            }
            const hookPointY = rect.top + hookY * rect.height;
            return { id, left: rect.left, right: rect.right, offset: hookPointY - rodY };
          });

          const posts = baseline ? [] : [...document.querySelectorAll('[data-rack-post]')]
            .map((post) => ({ side: post.dataset.rackPost, rect: post.getBoundingClientRect().toJSON() }));
          const track = baseline ? null : document.querySelector('[data-rack-track]')?.getBoundingClientRect().toJSON();
          return { rodY, items, posts, track };
        }, { anchors, baseline: BASELINE_MODE });

        if (measurements.error) {
          failures.push(`${width}px ${tabName} page ${pageIndex + 1}: ${measurements.error}`);
          continue;
        }
        const pageIds = new Set();
        for (const item of measurements.items) {
          if (!item.id || !Number.isFinite(item.offset)) {
            failures.push(`${width}px ${tabName} page ${pageIndex + 1}: missing hook measurement`);
            continue;
          }
          pageIds.add(item.id);
          const stats = totals.get(item.id) ?? { category: tabName, offsets: [], samples: 0 };
          stats.offsets.push(item.offset);
          stats.samples += 1;
          totals.set(item.id, stats);
          if (!BASELINE_MODE && Math.abs(item.offset) > 1.01) {
            failures.push(`${width}px ${tabName} page ${pageIndex + 1} ${item.id}: hook offset ${item.offset.toFixed(2)}px`);
          }
        }

        if (!BASELINE_MODE) {
          const sorted = [...measurements.items].sort((a, b) => a.left - b.left);
          for (let i = 1; i < sorted.length; i += 1) {
            const gap = sorted[i].left - sorted[i - 1].right;
            if (gap < 11.5) failures.push(`${width}px ${tabName} page ${pageIndex + 1}: ${sorted[i - 1].id} / ${sorted[i].id} gap is ${gap.toFixed(2)}px`);
          }
          const leftPost = measurements.posts.find((post) => post.side === 'left')?.rect;
          const rightPost = measurements.posts.find((post) => post.side === 'right')?.rect;
          if (!leftPost || !rightPost || !measurements.track) {
            failures.push(`${width}px ${tabName} page ${pageIndex + 1}: rack posts or track bounds missing`);
          } else {
            for (const item of measurements.items) {
              if (item.left < leftPost.right + 11.5 || item.right > rightPost.left - 11.5) {
                const leftClearance = item.left - leftPost.right;
                const rightClearance = rightPost.left - item.right;
                failures.push(`${width}px ${tabName} page ${pageIndex + 1} ${item.id}: post clearance left ${leftClearance.toFixed(2)}px, right ${rightClearance.toFixed(2)}px`);
              }
            }
          }
        }
      }

      if (!BASELINE_MODE && width >= 768 && await thumbnails.count() > 1) {
        await page.locator('#products button[aria-label="Previous garment"]').click();
        await page.waitForFunction(() => {
          const images = [...document.querySelectorAll('#audience-rack img[data-garment]')];
          return images.length > 0 && images.every((img) => img.complete && img.naturalWidth > 0);
        });
        const arrowOffsets = await page.evaluate(() => {
          const rod = document.querySelector('[data-rack-rod]')?.getBoundingClientRect();
          if (!rod) return { error: 'Previous arrow lost the rack rod.' };
          const rodY = rod.top + rod.height / 2;
          return [...document.querySelectorAll('#audience-rack img[data-garment]')].map((image) => {
            const rect = image.getBoundingClientRect();
            return { id: image.dataset.garment, offset: rect.top + Number(image.dataset.hookY) * rect.height - rodY };
          });
        });
        if ('error' in arrowOffsets) failures.push(`${width}px ${tabName}: ${arrowOffsets.error}`);
        else for (const item of arrowOffsets) {
          const stats = totals.get(item.id) ?? { category: tabName, offsets: [], samples: 0 };
          stats.offsets.push(item.offset);
          stats.samples += 1;
          totals.set(item.id, stats);
          if (Math.abs(item.offset) > 1.01) failures.push(`${width}px ${tabName} previous arrow ${item.id}: hook offset ${item.offset.toFixed(2)}px`);
        }
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}

console.log(`${BASELINE_MODE ? 'Before' : 'After'} hook-to-rod offsets (max absolute across all selected items and widths):`);
console.log('Category\tGarment\tMax |offset|\tSamples');
for (const [id, stats] of totals) {
  const maxOffset = Math.max(...stats.offsets.map(Math.abs));
  console.log(`${stats.category}\t${id}\t${maxOffset.toFixed(2)}px\t${stats.samples}`);
}
if (failures.length) {
  console.error(`\n${failures.length} rack check(s) failed:`);
  for (const failure of failures.slice(0, 80)) console.error(`- ${failure}`);
  if (failures.length > 80) console.error(`... and ${failures.length - 80} more`);
  process.exitCode = 1;
} else if (BASELINE_MODE) {
  console.log('\nBaseline captured.');
} else {
  console.log('\nAll rack anchor, clearance, and responsive checks passed.');
}
