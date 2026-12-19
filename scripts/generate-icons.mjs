// Regenerates the PNG app icons from public/favicon.svg.
// Usage: npm i -D sharp && npm run icons
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const svg = readFileSync(new URL('../public/favicon.svg', import.meta.url));
const out = (n) => new URL(`../public/${n}`, import.meta.url).pathname;
// Full-bleed square (no rounded corners) for maskable + iOS, which apply their own mask.
const square = Buffer.from(svg.toString().replace('rx="112"', 'rx="0"'));

await sharp(square).resize(192, 192).png().toFile(out('pwa-192x192.png'));
await sharp(square).resize(512, 512).png().toFile(out('pwa-512x512.png'));
await sharp(square).resize(180, 180).png().toFile(out('apple-touch-icon.png'));
console.log('Icons written.');
