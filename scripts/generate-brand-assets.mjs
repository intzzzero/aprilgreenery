// Draws the share card from the original logo and the favicons from the seedling emoji. Run after the logo changes:
//   pnpm brand:assets
// The logo is never recolored or redrawn: it is placed on white at its own proportions.
import { copyFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const logo = new URL('../src/assets/brand/aprilgreenery-logo.png', import.meta.url).pathname;
const out = (name) => new URL(`../public/${name}`, import.meta.url).pathname;
const white = { r: 255, g: 255, b: 255, alpha: 1 };

// Share card, 1200 × 630: the logo centered with generous space around it.
const cardLogo = await sharp(logo).resize({ width: 840 }).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: white } })
  .composite([{ input: cardLogo, gravity: 'center' }])
  .png()
  .toFile(out('og-default.png'));

// Favicon: the seedling emoji 🌱 (Twemoji, CC-BY 4.0), drawn from its SVG so it looks the
// same on every platform instead of depending on the visitor's emoji font.
const seedling = new URL('../src/assets/brand/seedling.svg', import.meta.url).pathname;
copyFileSync(seedling, out('favicon.svg'));
const render = (size, pad = 0) =>
  sharp(seedling, { density: 1200 })
    .resize(size - pad * 2, size - pad * 2)
    .extend({
      top: pad,
      bottom: pad,
      left: pad,
      right: pad,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

// Home-screen icon: opaque white, with room around the sprout.
await sharp(await render(180, 26))
  .flatten({ background: white })
  .png()
  .toFile(out('apple-touch-icon.png'));

// favicon.ico holding one 32 × 32 PNG (the ICO format allows a PNG payload).
const png32 = await render(32);
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // one image
header.writeUInt8(32, 6); // width
header.writeUInt8(32, 7); // height
header.writeUInt8(0, 8); // palette
header.writeUInt8(0, 9); // reserved
header.writeUInt16LE(1, 10); // color planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png32.length, 14);
header.writeUInt32LE(22, 18); // offset
writeFileSync(out('favicon.ico'), Buffer.concat([header, png32]));

console.log(
  'og-default.png, favicon.svg, apple-touch-icon.png, favicon.ico written to public/',
);
