const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// Create SVG icon with Fomoa AI branding (sparkles icon)
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#818cf8"/>
      <stop offset="100%" style="stop-color:#a78bfa"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="96" fill="url(#grad)"/>
  <g fill="white">
    <!-- Main sparkle -->
    <path d="M256 80 L276 176 L372 196 L276 216 L256 312 L236 216 L140 196 L236 176 Z"/>
    <!-- Small sparkle top right -->
    <path d="M380 120 L390 160 L430 170 L390 180 L380 220 L370 180 L330 170 L370 160 Z"/>
    <!-- Small sparkle bottom left -->
    <path d="M132 292 L142 332 L182 342 L142 352 L132 392 L122 352 L82 342 L122 332 Z"/>
    <!-- Tiny sparkle -->
    <path d="M350 340 L358 368 L386 376 L358 384 L350 412 L342 384 L314 376 L342 368 Z"/>
  </g>
</svg>`;

async function generateFavicons() {
  const publicDir = path.join(__dirname, '..', 'public');
  
  // Save SVG icon
  fs.writeFileSync(path.join(publicDir, 'icon.svg'), svgIcon);
  console.log('Created icon.svg');
  
  // Create buffer from SVG
  const svgBuffer = Buffer.from(svgIcon);
  
  // Generate PNG icons at various sizes
  const sizes = [16, 32, 48, 96, 144, 192, 512];
  
  for (const size of sizes) {
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(path.join(publicDir, `icon-${size}.png`));
    console.log(`Created icon-${size}.png`);
  }
  
  // Generate favicon.ico with multiple sizes (including 48px for Google)
  // ICO format: combine 16, 32, 48 sizes
  const ico16 = await sharp(svgBuffer).resize(16, 16).png().toBuffer();
  const ico32 = await sharp(svgBuffer).resize(32, 32).png().toBuffer();
  const ico48 = await sharp(svgBuffer).resize(48, 48).png().toBuffer();
  
  // Create ICO file manually (simplified format)
  const icoHeader = Buffer.alloc(6);
  icoHeader.writeUInt16LE(0, 0);     // Reserved
  icoHeader.writeUInt16LE(1, 2);     // Type: 1 = ICO
  icoHeader.writeUInt16LE(3, 4);     // Number of images
  
  const images = [
    { buffer: ico16, size: 16 },
    { buffer: ico32, size: 32 },
    { buffer: ico48, size: 48 }
  ];
  
  let offset = 6 + (16 * images.length); // Header + directory entries
  const directories = [];
  
  for (const img of images) {
    const dir = Buffer.alloc(16);
    dir.writeUInt8(img.size === 256 ? 0 : img.size, 0);  // Width
    dir.writeUInt8(img.size === 256 ? 0 : img.size, 1);  // Height
    dir.writeUInt8(0, 2);              // Color palette
    dir.writeUInt8(0, 3);              // Reserved
    dir.writeUInt16LE(1, 4);           // Color planes
    dir.writeUInt16LE(32, 6);          // Bits per pixel
    dir.writeUInt32LE(img.buffer.length, 8);  // Size
    dir.writeUInt32LE(offset, 12);     // Offset
    directories.push(dir);
    offset += img.buffer.length;
  }
  
  const icoBuffer = Buffer.concat([
    icoHeader,
    ...directories,
    ...images.map(img => img.buffer)
  ]);
  
  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), icoBuffer);
  console.log('Created favicon.ico (16x16, 32x32, 48x48)');
  
  // Apple touch icon (180x180)
  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.join(publicDir, 'apple-icon.png'));
  console.log('Created apple-icon.png (180x180)');
  
  console.log('\nAll favicons generated successfully!');
}

generateFavicons().catch(console.error);
