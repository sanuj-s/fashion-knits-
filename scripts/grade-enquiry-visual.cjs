// Run after render-enquiry-visual.py to prepare the original studio render.
const sharp = require('sharp');
sharp('/tmp/fashion-knits-enquiry-premium.png')
  .modulate({ saturation: 1.08, brightness: 0.98 })
  .webp({ quality: 90 })
  .toFile('public/assets/enquiry/knitwear-studio.webp')
  .catch(error => { console.error(error); process.exitCode = 1; });
