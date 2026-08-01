const fs = require('fs');
const path = require('path');
const { createCanvas } = (() => {
  try {
    return require('canvas');
  } catch (e) {
    return { createCanvas: null };
  }
})();

// Create icons directory
const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Minimal valid transparent 1x1 PNG bytes as baseline fallback if canvas module is not present
function createMinimalPNG(size) {
  // We can write valid PNGs using a simple pure JS raw PNG writer or standard canvas if available.
  // Below is a pure JS 32-bit RGBA PNG generator for high quality crisp icons without dependencies!

  const zlib = require('zlib');

  function crc32(buf) {
    let c = -1;
    for (let i = 0; i < buf.length; i++) {
      c = (c >>> 8) ^ crcTable[(c ^ buf[i]) & 0xff];
    }
    return (c ^ -1) >>> 0;
  }

  const crcTable = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 8)) : (c >>> 8);
    }
    crcTable[n] = c;
  }

  function makeChunk(type, data) {
    const len = data.length;
    const buf = Buffer.alloc(8 + len + 4);
    buf.writeUInt32BE(len, 0);
    buf.write(type, 4, 4, 'ascii');
    data.copy(buf, 8);
    const crcVal = crc32(buf.subarray(4, 8 + len));
    buf.writeUInt32BE(crcVal, 8 + len);
    return buf;
  }

  // Draw pixel buffer: size x size
  const rawData = Buffer.alloc(size * (size * 4 + 1));
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.42;

  for (let y = 0; y < size; y++) {
    const rowOffset = y * (size * 4 + 1);
    rawData[rowOffset] = 0; // Filter type 0 (None)

    for (let x = 0; x < size; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= radius) {
        // Dark purple gradient background with ghost icon styling
        rawData[pxOffset + 0] = 124; // R (#7c5cff)
        rawData[pxOffset + 1] = 92;  // G
        rawData[pxOffset + 2] = 255; // B
        rawData[pxOffset + 3] = 255; // A (opaque)

        // Draw ghost eye dots in upper middle
        const eyeY = cy - size * 0.1;
        const eyeX1 = cx - size * 0.15;
        const eyeX2 = cx + size * 0.15;
        const eyeDist1 = Math.sqrt((x - eyeX1) ** 2 + (y - eyeY) ** 2);
        const eyeDist2 = Math.sqrt((x - eyeX2) ** 2 + (y - eyeY) ** 2);
        const eyeRadius = size * 0.08;

        if (eyeDist1 <= eyeRadius || eyeDist2 <= eyeRadius) {
          rawData[pxOffset + 0] = 15;  // Dark eyes
          rawData[pxOffset + 1] = 15;
          rawData[pxOffset + 2] = 26;
        }
      } else {
        // Transparent background
        rawData[pxOffset + 0] = 0;
        rawData[pxOffset + 1] = 0;
        rawData[pxOffset + 2] = 0;
        rawData[pxOffset + 3] = 0;
      }
    }
  }

  const compressedData = zlib.deflateSync(rawData);

  // PNG Header
  const header = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR Chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(size, 0);
  ihdrData.writeUInt32BE(size, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 6; // color type RGBA
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  // IDAT Chunk
  const idatChunk = makeChunk('IDAT', compressedData);

  // IEND Chunk
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([header, ihdrChunk, idatChunk, iendChunk]);
}

[16, 48, 128].forEach((size) => {
  const iconPath = path.join(iconsDir, `icon${size}.png`);
  const pngBuffer = createMinimalPNG(size);
  fs.writeFileSync(iconPath, pngBuffer);
  console.log(`Generated ${iconPath}`);
});
