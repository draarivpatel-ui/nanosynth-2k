// Social preview card: index.html must name the first-party preview image by
// absolute URL for every card type that reads one, and that URL must resolve to
// the committed 1200 x 630 PNG in the published tree.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const REPO = 'nanosynth-2k';
const PREVIEW = 'docs/og-preview.png';
const IMAGE = `https://aariv.xyz/${REPO}/${PREVIEW}`;
const FILE = path.join(ROOT, PREVIEW);

function metaContent(html, key) {
  for (const tag of html.matchAll(/<meta\s[^>]*>/gi)) {
    const attrs = Object.fromEntries(
      [...tag[0].matchAll(/([a-z:-]+)="([^"]*)"/gi)].map((m) => [m[1].toLowerCase(), m[2]])
    );
    if (attrs.property === key || attrs.name === key) return attrs.content;
  }
  return undefined;
}

test('index.html points og:image and twitter:image at the absolute first-party preview', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.equal(metaContent(html, 'og:image'), IMAGE);
  assert.equal(metaContent(html, 'twitter:image'), IMAGE);
  assert.equal(metaContent(html, 'twitter:card'), 'summary_large_image');
  assert.equal(metaContent(html, 'og:image:width'), '1200');
  assert.equal(metaContent(html, 'og:image:height'), '630');
  assert.ok(metaContent(html, 'og:image:alt'), 'og:image:alt is set');
  assert.ok(metaContent(html, 'twitter:image:alt'), 'twitter:image:alt is set');
  // Pages publishes the repository root, so the URL path must be the committed file path.
  assert.equal(new URL(IMAGE).pathname, `/${REPO}/${PREVIEW}`);
  assert.equal(new URL(IMAGE).pathname.slice(`/${REPO}`.length), `/${PREVIEW}`);
});

test(`${PREVIEW} is a 1200 x 630 PNG`, () => {
  assert.ok(fs.statSync(FILE).size > 1000, 'preview image is present and not a stub');
  const png = fs.readFileSync(FILE);
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'png signature');
  assert.equal(png.toString('ascii', 12, 16), 'IHDR', 'first chunk is IHDR');
  assert.equal(png.readUInt32BE(16), 1200, 'width');
  assert.equal(png.readUInt32BE(20), 630, 'height');
  assert.equal(png.toString('ascii', png.length - 8, png.length - 4), 'IEND', 'png is complete');
});

test(`${PREVIEW} is tracked by git so Pages publishes it`, () => {
  const tracked = spawnSync('git', ['ls-files', '--error-unmatch', '--', PREVIEW], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(tracked.status, 0, 'the preview image must be committed, not only present on disk');
});
