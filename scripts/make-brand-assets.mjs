import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const INPUT_PATH = path.resolve('brand-source/jingg-labs-wallpaper.png');
const PUBLIC_DIR = path.resolve('public');
const BRAND_DIR = path.join(PUBLIC_DIR, 'brand');

const WHITE_THRESHOLD = 200;
const NOISE_FLOOR = 8;
const PADDING_RATIO = 0.04;
const ICON_BG = { r: 5, g: 5, b: 5 }; // #050505
const ICON_MARK_WIDTH_RATIO = 0.7;
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

function isNearWhite(r, g, b) {
  return r > WHITE_THRESHOLD && g > WHITE_THRESHOLD && b > WHITE_THRESHOLD;
}

function findBoundingBox(data, width, channels, xStart, xEnd, yStart, yEnd) {
  let minX = width;
  let minY = yEnd;
  let maxX = -1;
  let maxY = -1;

  for (let y = yStart; y <= yEnd; y++) {
    for (let x = xStart; x <= xEnd; x++) {
      const idx = (y * width + x) * channels;
      if (isNearWhite(data[idx], data[idx + 1], data[idx + 2])) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    throw new Error('Could not detect near-white logo pixels in the target region.');
  }

  return {
    left: minX,
    top: minY,
    right: maxX,
    bottom: maxY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
}

function findMarkGapEndX(data, width, channels, box) {
  const gaps = [];
  let inGap = false;
  let gapStart = box.left;

  for (let x = box.left; x <= box.right; x++) {
    let hasWhite = false;
    for (let y = box.top; y <= box.bottom; y++) {
      const idx = (y * width + x) * channels;
      if (isNearWhite(data[idx], data[idx + 1], data[idx + 2])) {
        hasWhite = true;
        break;
      }
    }

    if (!hasWhite && !inGap) {
      inGap = true;
      gapStart = x;
    } else if (hasWhite && inGap) {
      gaps.push({ start: gapStart, end: x - 1, length: x - gapStart });
      inGap = false;
    }
  }

  if (gaps.length === 0) {
    throw new Error('Could not locate an empty column gap between mark and wordmark.');
  }

  const maxGap = Math.max(...gaps.map((g) => g.length));
  const markWordmarkGap = gaps.find((g) => g.length >= maxGap * 0.6);
  if (!markWordmarkGap) {
    throw new Error('Could not identify the mark-to-wordmark column gap.');
  }

  return markWordmarkGap.start - 1;
}

function padBox(box, imgWidth, imgHeight) {
  const padX = Math.max(4, Math.round(box.width * PADDING_RATIO));
  const padY = Math.max(4, Math.round(box.height * PADDING_RATIO));

  const left = Math.max(0, box.left - padX);
  const top = Math.max(0, box.top - padY);
  const right = Math.min(imgWidth - 1, box.right + padX);
  const bottom = Math.min(imgHeight - 1, box.bottom + padY);

  return {
    left,
    top,
    width: right - left + 1,
    height: bottom - top + 1,
  };
}

async function extractTransparentWhitePng(sourcePath, region, outPath) {
  const { data, info } = await sharp(sourcePath)
    .extract(region)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixelCount = info.width * info.height;
  const rgba = Buffer.alloc(pixelCount * 4);

  for (let p = 0; p < pixelCount; p++) {
    const srcIdx = p * info.channels;
    const dstIdx = p * 4;

    const r = data[srcIdx];
    const g = data[srcIdx + 1];
    const b = data[srcIdx + 2];

    // Neutral white glyphs have R ~= G ~= B, while background lime glow has B << G.
    // Using min(r, g, b) with a small noise floor suppresses faint green haze cleanly.
    const neutralLevel = Math.min(r, g, b);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const alpha =
      neutralLevel <= NOISE_FLOOR
        ? 0
        : Math.min(255, Math.max(0, Math.round(((lum - NOISE_FLOOR) / (255 - NOISE_FLOOR)) * 255)));

    rgba[dstIdx] = 255;
    rgba[dstIdx + 1] = 255;
    rgba[dstIdx + 2] = 255;
    rgba[dstIdx + 3] = alpha;
  }

  const buffer = await sharp(rgba, {
    raw: {
      width: info.width,
      height: info.height,
      channels: 4,
    },
  })
    .png({ compressionLevel: 9 })
    .toBuffer();

  await fs.promises.writeFile(outPath, buffer);
  return { buffer, width: info.width, height: info.height };
}

async function createSquareIcon(markBuffer, size, outPath) {
  const targetMarkWidth = Math.round(size * ICON_MARK_WIDTH_RATIO);
  const resizedMark = await sharp(markBuffer)
    .resize({ width: targetMarkWidth, kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 3,
      background: ICON_BG,
    },
  })
    .composite([{ input: resizedMark, gravity: 'center' }])
    .flatten({ background: ICON_BG })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(outPath);
}

async function createOgImage(sourcePath, origWidth, origHeight, lockupTop, outPath) {
  const scale = OG_WIDTH / origWidth;
  const scaledHeight = Math.round(origHeight * scale);
  const scaledLockupTop = Math.round(lockupTop * scale);

  // Place logo in the upper-middle (~16% from top) so the bottom lime glow sits along the bottom edge.
  const cropTop = Math.max(
    0,
    Math.min(scaledHeight - OG_HEIGHT, Math.round(scaledLockupTop - OG_HEIGHT * 0.16))
  );

  await sharp(sourcePath)
    .resize({ width: OG_WIDTH, height: scaledHeight, kernel: sharp.kernel.lanczos3 })
    .extract({ left: 0, top: cropTop, width: OG_WIDTH, height: OG_HEIGHT })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(outPath);
}

async function main() {
  await fs.promises.mkdir(BRAND_DIR, { recursive: true });

  const { data, info } = await sharp(INPUT_PATH)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const topRegionMaxY = Math.floor(height * 0.7) - 1;

  const lockupBox = findBoundingBox(data, width, channels, 0, width - 1, 0, topRegionMaxY);
  const markMaxX = findMarkGapEndX(data, width, channels, lockupBox);
  const markBox = findBoundingBox(
    data,
    width,
    channels,
    lockupBox.left,
    markMaxX,
    lockupBox.top,
    lockupBox.bottom
  );

  const lockupCrop = padBox(lockupBox, width, height);
  const markCrop = padBox(markBox, width, height);

  const lockupPath = path.join(BRAND_DIR, 'logo-lockup.png');
  const markPath = path.join(BRAND_DIR, 'logo-mark.png');
  const ogPath = path.join(BRAND_DIR, 'og-jingg-labs.png');

  await extractTransparentWhitePng(INPUT_PATH, lockupCrop, lockupPath);
  const { buffer: markBuffer } = await extractTransparentWhitePng(INPUT_PATH, markCrop, markPath);

  await createSquareIcon(markBuffer, 32, path.join(PUBLIC_DIR, 'favicon-32.png'));
  await createSquareIcon(markBuffer, 180, path.join(PUBLIC_DIR, 'apple-touch-icon.png'));
  await createSquareIcon(markBuffer, 512, path.join(PUBLIC_DIR, 'icon-512.png'));
  await createOgImage(INPUT_PATH, width, height, lockupBox.top, ogPath);

  console.log('Generated brand assets successfully.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
