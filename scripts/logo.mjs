// Renders the vector logo to PNG sizes, and the link preview image from the home page scene.
import sharp from 'sharp'; import fs from 'node:fs';
const svg = fs.readFileSync('public/logo.svg');
const at = (n) => sharp(svg, { density: 72 * Math.min(n / 900 * 2, 8) }).resize(n, n).png();
await at(2048).toFile('public/logo-2048.png'); await at(512).toFile('src/app/icon.png'); await at(180).toFile('src/app/apple-icon.png');
const sky = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b3a9e"/><stop offset="1" stop-color="#5b9df5"/></linearGradient><rect width="1200" height="630" fill="url(#s)"/></svg>';
await sharp(Buffer.from(sky)).composite([{ input: await sharp('public/scene.svg').resize(1200, 315).png().toBuffer(), left: 0, top: 315 }, { input: await at(440).toBuffer(), left: 380, top: 70 }]).png().toFile('public/og.png');
