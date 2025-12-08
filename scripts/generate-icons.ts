// Run with: bun run scripts/generate-icons.ts
// Requires: bun add -d sharp

import sharp from 'sharp';
import { mkdir } from 'fs/promises';
import { join } from 'path';

const sizes = [16, 48, 128];

async function generateIcon(size: number): Promise<Buffer> {
  // Create SVG with memory bars icon
  const svg = `
    <svg width="${size}" height="${size}" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#667eea"/>
          <stop offset="100%" style="stop-color:#764ba2"/>
        </linearGradient>
      </defs>
      <rect width="128" height="128" rx="24" fill="url(#bg)"/>
      <rect x="24" y="64" width="20" height="40" rx="4" fill="white"/>
      <rect x="54" y="44" width="20" height="60" rx="4" fill="white"/>
      <rect x="84" y="24" width="20" height="80" rx="4" fill="white"/>
    </svg>
  `;

  return sharp(Buffer.from(svg))
    .resize(size, size)
    .png()
    .toBuffer();
}

async function main() {
  const iconsDir = join(import.meta.dir, '..', 'icons');
  await mkdir(iconsDir, { recursive: true });

  for (const size of sizes) {
    const buffer = await generateIcon(size);
    await Bun.write(join(iconsDir, `icon${size}.png`), buffer);
    console.log(`Generated icon${size}.png`);
  }

  console.log('Done!');
}

main();
