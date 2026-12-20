const crypto = require('crypto');
const sharp = require('sharp');

// Verify the real format from magic bytes; the client-declared MIME type is not trusted.
function detectFormat(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpeg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

async function inspect(buf) {
  const format = detectFormat(buf);
  if (!format) {
    const e = new Error('File contents do not match a supported image format.');
    e.status = 400;
    throw e;
  }
  let meta;
  try {
    meta = await sharp(buf, { limitInputPixels: 100e6 }).metadata();
  } catch {
    const e = new Error('Image could not be decoded. It may be corrupted.');
    e.status = 400;
    throw e;
  }
  const notes = [];
  if (!meta.exif) notes.push('No EXIF metadata found. Many platforms strip EXIF, so this alone is not evidence of manipulation.');
  if (meta.width < 256 || meta.height < 256) notes.push('Low resolution limits the reliability of any analysis.');
  return {
    sha256: sha256(buf),
    format,
    sizeBytes: buf.length,
    width: meta.width,
    height: meta.height,
    colorSpace: meta.space,
    channels: meta.channels,
    hasAlpha: !!meta.hasAlpha,
    density: meta.density || null,
    hasExif: !!meta.exif,
    hasIcc: !!meta.icc,
    notes
  };
}
module.exports = { inspect, detectFormat, sha256 };
