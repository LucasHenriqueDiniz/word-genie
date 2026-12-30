#!/usr/bin/env node
// Rasterizes scripts/og-image.svg into public/og-image.png (1200x630, the
// standard Open Graph / Twitter Card size). Edit the SVG and rerun this to
// update the social-share preview image.
const path = require('path');
const sharp = require('sharp');

const SRC = path.join(__dirname, 'og-image.svg');
const OUT = path.join(__dirname, '../public/og-image.png');

sharp(SRC)
  .resize(1200, 630)
  .png()
  .toFile(OUT)
  .then((info) => {
    console.log(`Saved: public/og-image.png (${info.width}x${info.height}, ${info.size} bytes)`);
  })
  .catch((err) => {
    console.error('Failed to generate og-image.png:', err.message);
    process.exit(1);
  });
