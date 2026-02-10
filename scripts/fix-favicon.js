const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// Use the existing SVG icon
const svgPath = path.join(__dirname, '..', 'public', 'icon.svg');
const publicDir = path.join(__dirname, '..', 'public');

async function generateFavicons() {
  // Read existing SVG
  const svgBuffer = fs.readFileSync(svgPath);
  
  // Generate 48px PNG (Google's minimum requirement)
  const png48 = await sharp(svgBuffer)
    .resize(48, 48)
    .png()
    .toBuffer();
  
  fs.writeFileSync(path.join(publicDir, 'icon-48.png'), png48);
  console.log('Created icon-48.png');
  
  // For favicon.ico, use PNG-to-ICO approach with multiple sizes
  const png16 = await sharp(svgBuffer).resize(16, 16).png().toBuffer();
  const png32 = await sharp(svgBuffer).resize(32, 32).png().toBuffer();
  
  // Create proper ICO file with 16, 32, 48 sizes
  // ICO header: 6 bytes
  const numImages = 3;
  const headerSize = 6;
  const dirEntrySize = 16;
  
  const pngs = [
    { data: png16, size: 16 },
    { data: png32, size: 32 },
    { data: png48, size: 48 }
  ];
  
  // Calculate offsets
  let dataOffset = headerSize + (dirEntrySize * numImages);
  
  // ICO Header
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);      // Reserved (0)
  header.writeUInt16LE(1, 2);      // Image type (1 = ICO)
  header.writeUInt16LE(numImages, 4); // Number of images
  
  // Directory entries + image data
  const dirEntries = [];
  const imageBuffers = [];
  
  for (const png of pngs) {
    const entry = Buffer.alloc(dirEntrySize);
    entry.writeUInt8(png.size, 0);        // Width (0 means 256)
    entry.writeUInt8(png.size, 1);        // Height
    entry.writeUInt8(0, 2);               // Color palette (0 = no palette)
    entry.writeUInt8(0, 3);               // Reserved
    entry.writeUInt16LE(1, 4);            // Color planes
    entry.writeUInt16LE(32, 6);           // Bits per pixel
    entry.writeUInt32LE(png.data.length, 8);  // Image data size
    entry.writeUInt32LE(dataOffset, 12);  // Offset to image data
    
    dirEntries.push(entry);
    imageBuffers.push(png.data);
    dataOffset += png.data.length;
  }
  
  // Combine all parts
  const icoBuffer = Buffer.concat([header, ...dirEntries, ...imageBuffers]);
  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), icoBuffer);
  
  console.log('Created favicon.ico with 16x16, 32x32, 48x48');
  
  // Verify
  const stats = fs.statSync(path.join(publicDir, 'favicon.ico'));
  console.log(`favicon.ico size: ${stats.size} bytes`);
}

generateFavicons().catch(console.error);
