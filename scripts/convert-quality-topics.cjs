const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const dir = path.join(__dirname, '../public/assets/images/quality-topics');
async function convert() {
  for (const file of fs.readdirSync(dir).filter(name => name.endsWith('.png'))) {
    const source = path.join(dir, file);
    await sharp(source).webp({ quality: 88 }).toFile(source.replace('.png', '.webp'));
  }
}
convert().catch(error => { console.error(error); process.exitCode = 1; });
