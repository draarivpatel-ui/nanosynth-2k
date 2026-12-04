// Renders the social preview card (docs/og-preview.png, 1200 x 630) with headless Chrome.
// Node stdlib only. Usage: node node tools/og-preview.mjs
// Env: CHROME_PATH points at a Chrome or Chromium binary when it is not found automatically.
// On macOS, keep the render off the foreground:
//   taskpolicy -c background nice -n 15 node node tools/og-preview.mjs
//
// The card markup below is served on 127.0.0.1, captured at 2x device scale and box filtered
// down to 1200 x 630, so the PNG depends only on this file and the Chrome
// build. A throwaway Chrome profile in one temp folder is removed on exit, together with the
// local server, whether the run succeeds, fails or is interrupted.

import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { inflateSync, deflateSync } from 'node:zlib';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUTPUT = join(ROOT, 'docs', 'og-preview.png');
const WIDTH = 1200;
const HEIGHT = 630;
const SCALE = 2;

const CARD = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>NanoSynth-2K preview card</title>
<style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body { background: #070b16; color: #d5e8ff; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .art { position: absolute; inset: 0; width: 1200px; height: 630px; }
  .card { position: relative; box-sizing: border-box; width: 1200px; height: 630px; padding: 56px 72px 60px; display: flex; flex-direction: column; }
  .brand { display: flex; align-items: center; gap: 14px; }
  .brand svg { display: block; width: 38px; height: 38px; }
  .brand span { font-size: 25px; font-weight: 700; letter-spacing: 0.01em; }
  .url { position: absolute; top: 68px; right: 72px; font-size: 19px; color: #7f9bc4; }
  h1 { margin: 46px 0 0; font-size: 82px; line-height: 1.04; font-weight: 700; letter-spacing: -0.045em; white-space: nowrap; }
  h1 em { font-style: normal; color: #4fd6c9; }
  .sub { margin: 20px 0 0; font-size: 26px; font-weight: 600; color: #4fd6c9; }
  .lede { margin: 20px 0 0; max-width: 590px; font-size: 23px; line-height: 1.5; color: #7f9bc4; }
  .chips { display: flex; flex-wrap: wrap; gap: 12px; margin-top: auto; max-width: 610px; }
  .chip { padding: 9px 16px; border: 1px solid #22365a; border-radius: 4px; background: #101a2e; font-size: 19px; font-weight: 600; color: #d5e8ff; }
</style>
</head>
<body>
<svg class="art" viewBox="0 0 1200 630" aria-hidden="true">
  <defs>
    <clipPath id="cell"><rect x="700" y="96" width="428" height="438" rx="8"/></clipPath>
  </defs>
  <rect x="700" y="96" width="428" height="438" rx="8" fill="#101a2e" stroke="#22365a"/>
  <g clip-path="url(#cell)" fill="none" stroke="#4fd6c9" stroke-width="2">
  <circle cx="842" cy="300" r="24" opacity="0.71"/>
  <circle cx="842" cy="300" r="48" opacity="0.67"/>
  <circle cx="842" cy="300" r="72" opacity="0.62"/>
  <circle cx="842" cy="300" r="96" opacity="0.58"/>
  <circle cx="842" cy="300" r="120" opacity="0.54"/>
  <circle cx="842" cy="300" r="144" opacity="0.5"/>
  <circle cx="842" cy="300" r="168" opacity="0.46"/>
  <circle cx="842" cy="300" r="192" opacity="0.41"/>
  <circle cx="842" cy="300" r="216" opacity="0.37"/>
  <circle cx="842" cy="300" r="240" opacity="0.33"/>
  <circle cx="842" cy="300" r="264" opacity="0.29"/>
  <circle cx="842" cy="300" r="288" opacity="0.25"/>
  <circle cx="842" cy="300" r="312" opacity="0.2"/>
  <circle cx="842" cy="300" r="336" opacity="0.16"/>
  <circle cx="842" cy="300" r="360" opacity="0.12"/>
  <circle cx="842" cy="300" r="384" opacity="0.08"/>
  <circle cx="988" cy="300" r="24" opacity="0.71"/>
  <circle cx="988" cy="300" r="48" opacity="0.67"/>
  <circle cx="988" cy="300" r="72" opacity="0.62"/>
  <circle cx="988" cy="300" r="96" opacity="0.58"/>
  <circle cx="988" cy="300" r="120" opacity="0.54"/>
  <circle cx="988" cy="300" r="144" opacity="0.5"/>
  <circle cx="988" cy="300" r="168" opacity="0.46"/>
  <circle cx="988" cy="300" r="192" opacity="0.41"/>
  <circle cx="988" cy="300" r="216" opacity="0.37"/>
  <circle cx="988" cy="300" r="240" opacity="0.33"/>
  <circle cx="988" cy="300" r="264" opacity="0.29"/>
  <circle cx="988" cy="300" r="288" opacity="0.25"/>
  <circle cx="988" cy="300" r="312" opacity="0.2"/>
  <circle cx="988" cy="300" r="336" opacity="0.16"/>
  <circle cx="988" cy="300" r="360" opacity="0.12"/>
  <circle cx="988" cy="300" r="384" opacity="0.08"/>
  </g>
  <circle cx="842" cy="300" r="7" fill="#ffb347"/>
  <circle cx="988" cy="300" r="7" fill="#ffb347"/>
  <polyline points="716,493.57 719,497.82 722,501.34 725,503.85 728,505.17 731,505.28 734,504.31 737,502.5 740,500.19 743,497.75 746,495.51 749,493.76 752,492.66 755,492.26 758,492.44 761,492.99 764,493.62 767,493.99 770,493.78 773,492.76 776,490.81 779,487.93 782,484.27 785,480.1 788,475.8 791,471.76 794,468.37 797,465.97 800,464.76 803,464.81 806,466.06 809,468.29 812,471.18 815,474.37 818,477.47 821,480.15 824,482.19 827,483.47 830,484.02 833,484 836,483.68 839,483.36 842,483.38 845,484 848,485.42 851,487.67 854,490.69 857,494.25 860,498.04 863,501.66 866,504.74 869,506.91 872,507.94 875,507.69 878,506.19 881,503.61 884,500.24 887,496.44 890,492.62 893,489.15 896,486.31 899,484.28 902,483.11 905,482.7 908,482.82 911,483.19 914,483.48 917,483.37 920,482.65 923,481.19 926,479 929,476.22 932,473.14 935,470.09 938,467.46 941,465.6 944,464.81 947,465.24 950,466.92 953,469.74 956,473.44 959,477.67 962,482.02 965,486.09 968,489.55 971,492.16 974,493.81 977,494.53 980,494.5 983,493.97 986,493.29 989,492.76 992,492.68 995,493.22 998,494.46 1001,496.3 1004,498.55 1007,500.9 1010,503.01 1013,504.49 1016,505.06 1019,504.49 1022,502.72 1025,499.81 1028,495.97 1031,491.53 1034,486.87 1037,482.42 1040,478.55 1043,475.55 1046,473.59 1049,472.7 1052,472.75 1055,473.51 1058,474.67 1061,475.89 1064,476.84 1067,477.29 1070,477.1 1073,476.26 1076,474.92 1079,473.33 1082,471.8 1085,470.69 1088,470.32 1091,470.93 1094,472.66 1097,475.49 1100,479.26 1103,483.69 1106,488.4 1109,492.98 1112,497.03" fill="none" stroke="#ffb347" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  <polyline points="716,505.58 719,504.63 722,502.48 725,499.24 728,495.18 731,490.65 734,486.07 737,481.83 740,478.29 743,475.69 746,474.13 749,473.57 752,473.86 755,474.72 758,475.82 761,476.82 764,477.43 767,477.46 770,476.82 773,475.59 776,473.95 779,472.18 782,470.65 785,469.68 788,469.59 791,470.57 794,472.69 797,475.89 800,479.94 803,484.53 806,489.25 809,493.69 812,497.47 815,500.3 818,502.01 821,502.59 824,502.14 827,500.92 830,499.25 833,497.47 836,495.93 839,494.87 842,494.45 845,494.67 848,495.43 851,496.49 854,497.53 857,498.21 860,498.22 863,497.32 866,495.38 869,492.43 872,488.61 875,484.21 878,479.61 881,475.21 884,471.41 887,468.54 890,466.82 893,466.32 896,466.97 899,468.58 902,470.82 905,473.35 908,475.8 911,477.86 914,479.31 917,480.06 920,480.15 923,479.77 926,479.19 929,478.72 932,478.69 935,479.38 938,480.96 941,483.47 944,486.83 947,490.8 950,495.04 953,499.18 956,502.79 959,505.53 962,507.14 965,507.49 968,506.6 971,504.63 974,501.86 977,498.66 980,495.4 983,492.44 986,490.06 989,488.42 992,487.54 995,487.33 998,487.54 1001,487.89 1004,488.04 1007,487.69 1010,486.63 1013,484.74 1016,482.05 1019,478.73 1022,475.06 1025,471.4 1028,468.15 1031,465.68 1034,464.27 1037,464.11 1040,465.23 1043,467.5 1046,470.69 1049,474.44 1052,478.37 1055,482.08 1058,485.24 1061,487.64 1064,489.16 1067,489.87 1070,489.92 1073,489.6 1076,489.21 1079,489.09 1082,489.5 1085,490.61 1088,492.45 1091,494.94 1094,497.86 1097,500.88 1100,503.63 1103,505.73 1106,506.88 1109,506.85 1112,505.56" fill="none" stroke="#4fd6c9" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
</svg>
<main class="card">
  <div class="brand">
    <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="4" fill="#101a2e" stroke="#22365a"/><path d="M4 16c3-9 5-9 8 0s5 9 8 0 5-9 8 0" fill="none" stroke="#4fd6c9" stroke-width="2.5" stroke-linecap="round"/><circle cx="16" cy="24" r="2.5" fill="#ffb347"/></svg>
    <span>NanoSynth-2K</span>
  </div>
  <span class="url">aariv.xyz/nanosynth-2k</span>
  <h1>NanoSynth-<em>2K</em></h1>
  <p class="sub">Wave optics and physical synthesis</p>
  <p class="lede">Wave interference optics, Karplus-Strong and FM synthesis, deterministic state and SHA-256 audited lab exports in one zero dependency page.</p>
  <div class="chips">
    <span class="chip">Wave interference</span>
    <span class="chip">Karplus-Strong</span>
    <span class="chip">FM synthesis</span>
    <span class="chip">SHA-256 audited exports</span>
  </div>
</main>
</body>
</html>`;

function cardMarkup() {
  return CARD;
}

/* ---------- PNG codec (8 bit RGB and RGBA, no interlacing) ---------- */

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function decodePng(buf) {
  if (!buf.subarray(0, 8).equals(SIGNATURE)) throw new Error('not a PNG file');
  let width = 0;
  let height = 0;
  let channels = 0;
  const idat = [];
  for (let offset = 8; offset + 12 <= buf.length;) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (crc32(buf.subarray(offset + 4, offset + 8 + length)) !== buf.readUInt32BE(offset + 8 + length)) {
      throw new Error(`corrupt ${type} chunk`);
    }
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      const depth = data[8];
      const colorType = data[9];
      if (depth !== 8 || (colorType !== 2 && colorType !== 6)) throw new Error(`unsupported PNG format: depth ${depth}, type ${colorType}`);
      if (data[10] !== 0 || data[11] !== 0 || data[12] !== 0) throw new Error('unsupported PNG compression, filter or interlace');
      channels = colorType === 2 ? 3 : 4;
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const pixels = Buffer.alloc(height * stride);
  let pos = 0;
  for (let y = 0; y < height; y += 1) {
    const filter = raw[pos];
    pos += 1;
    const row = pixels.subarray(y * stride, (y + 1) * stride);
    const prior = y ? pixels.subarray((y - 1) * stride, y * stride) : null;
    raw.copy(row, 0, pos, pos + stride);
    pos += stride;
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? row[x - channels] : 0;
      const up = prior ? prior[x] : 0;
      const corner = prior && x >= channels ? prior[x - channels] : 0;
      if (filter === 1) row[x] = (row[x] + left) & 0xff;
      else if (filter === 2) row[x] = (row[x] + up) & 0xff;
      else if (filter === 3) row[x] = (row[x] + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) row[x] = (row[x] + paeth(left, up, corner)) & 0xff;
      else if (filter !== 0) throw new Error(`unsupported PNG filter ${filter}`);
    }
  }
  return { width, height, channels, pixels };
}

function encodePng({ width, height, channels, pixels }) {
  const stride = width * channels;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = channels === 3 ? 2 : 6;
  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* Averages each SCALE x SCALE block. Colors are weighted by alpha so transparent edges stay clean. */
function downsample(image) {
  const { channels, pixels } = image;
  const width = image.width / SCALE;
  const height = image.height / SCALE;
  const opaque = channels === 3 || !pixels.some((v, i) => i % 4 === 3 && v !== 255);
  const outChannels = opaque ? 3 : 4;
  const out = Buffer.alloc(width * height * outChannels);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let dy = 0; dy < SCALE; dy += 1) {
        for (let dx = 0; dx < SCALE; dx += 1) {
          const i = ((y * SCALE + dy) * image.width + x * SCALE + dx) * channels;
          const alpha = channels === 4 ? pixels[i + 3] : 255;
          r += pixels[i] * alpha;
          g += pixels[i + 1] * alpha;
          b += pixels[i + 2] * alpha;
          a += alpha;
        }
      }
      const o = (y * width + x) * outChannels;
      out[o] = Math.round(r / a);
      out[o + 1] = Math.round(g / a);
      out[o + 2] = Math.round(b / a);
      if (outChannels === 4) out[o + 3] = Math.round(a / (SCALE * SCALE));
    }
  }
  return { width, height, channels: outChannels, pixels: out };
}

/* ---------- Capture ---------- */

// CHROME_PATH wins. Otherwise the macOS Applications folder is scanned for a browser bundle
// whose name ends in ".app" and holds "chrome"; its executable sits in Contents/MacOS under
// the bundle name. The vendor name is deliberately not spelled out.
function findChrome() {
  const candidates = [process.env.CHROME_PATH, '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  try {
    for (const app of readdirSync('/Applications').sort()) {
      if (/chrome/i.test(app) && app.endsWith('.app')) {
        candidates.push(join('/Applications', app, 'Contents', 'MacOS', app.slice(0, -4)));
      }
    }
  } catch {
    /* no Applications folder */
  }
  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) throw new Error('Chrome not found; set CHROME_PATH to a Chrome or Chromium binary');
  return found;
}

function serveCard(html) {
  const body = Buffer.from(html, 'utf8');
  const server = createServer((req, res) => {
    if ((req.url || '/').split('?')[0] !== '/') {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-length': body.length });
    res.end(body);
  });
  return new Promise((resolvePromise, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolvePromise(server));
  });
}

function capture(url, workDir, state) {
  const shot = join(workDir, 'capture.png');
  const args = [
    '--headless=new',
    `--user-data-dir=${join(workDir, 'profile')}`,
    `--screenshot=${shot}`,
    `--window-size=${WIDTH},${HEIGHT}`,
    `--force-device-scale-factor=${SCALE}`,
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-sync',
    '--disable-background-networking',
    '--disable-component-update',
    '--metrics-recording-only',
    '--mute-audio',
    '--lang=en-US',
    '--virtual-time-budget=2000',
    '--run-all-compositor-stages-before-draw',
    url,
  ];
  return new Promise((resolvePromise, reject) => {
    const chrome = spawn(findChrome(), args, { stdio: 'ignore' });
    state.chrome = chrome;
    const timer = setTimeout(() => {
      chrome.kill('SIGKILL');
      reject(new Error('Chrome capture timed out'));
    }, 60000);
    chrome.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    chrome.once('exit', (code) => {
      clearTimeout(timer);
      state.chrome = null;
      if (code === 0 && existsSync(shot)) resolvePromise(readFileSync(shot));
      else reject(new Error(`Chrome capture failed (exit ${code})`));
    });
  });
}

/* ---------- Main ---------- */

// One state object so an interrupt can tear down the same server, browser and temp folder
// that the run created.
const state = { server: null, chrome: null, workDir: null };

function teardown() {
  if (state.chrome) {
    try {
      state.chrome.kill('SIGKILL');
    } catch {
      /* already gone */
    }
    state.chrome = null;
  }
  if (state.server) {
    state.server.closeAllConnections();
    state.server.close();
    state.server = null;
  }
  if (state.workDir) {
    rmSync(state.workDir, { recursive: true, force: true });
    state.workDir = null;
  }
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    teardown();
    process.exit(130);
  });
}

async function main() {
  try {
    state.workDir = mkdtempSync(join(tmpdir(), 'og-preview-'));
    state.server = await serveCard(cardMarkup());
    const shot = await capture(`http://127.0.0.1:${state.server.address().port}/`, state.workDir, state);
    const image = decodePng(shot);
    if (image.width !== WIDTH * SCALE || image.height !== HEIGHT * SCALE) {
      throw new Error(`captured ${image.width}x${image.height}, expected ${WIDTH * SCALE}x${HEIGHT * SCALE}`);
    }
    const png = encodePng(downsample(image));
    mkdirSync(dirname(OUTPUT), { recursive: true });
    writeFileSync(OUTPUT, png);
    console.log(`${WIDTH}x${HEIGHT} ${png.length} bytes sha256 ${createHash('sha256').update(png).digest('hex')}`);
  } finally {
    teardown();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
