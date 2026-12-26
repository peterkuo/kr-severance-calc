// Minimalist Muji-style Won ledger icon for kr-severance-calc.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const len2 = vx * vx + vy * vy;
  const t = len2 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / len2)) : 0;
  const dx = px - (x1 + t * vx);
  const dy = py - (y1 + t * vy);
  return Math.hypot(dx, dy);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.042;
  const barStroke = n * 0.032;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;
      const px = u * n;
      const py = v * n;

      // Subtle inner cream frame border
      const inOuter = u > 0.14 && u < 0.86 && v > 0.14 && v < 0.86;
      const inInner = u > 0.17 && u < 0.83 && v > 0.17 && v < 0.83;
      const isFrame = inOuter && !inInner;

      // Crisp geometric 'W' + horizontal bars for ₩ (Korean Won)
      const d1 = distToSegment(px, py, n * 0.27, n * 0.31, n * 0.37, n * 0.69);
      const d2 = distToSegment(px, py, n * 0.37, n * 0.69, n * 0.50, n * 0.38);
      const d3 = distToSegment(px, py, n * 0.50, n * 0.38, n * 0.63, n * 0.69);
      const d4 = distToSegment(px, py, n * 0.63, n * 0.69, n * 0.73, n * 0.31);
      const b1 = distToSegment(px, py, n * 0.23, n * 0.47, n * 0.77, n * 0.47);
      const b2 = distToSegment(px, py, n * 0.23, n * 0.57, n * 0.77, n * 0.57);

      const isWon = Math.min(d1, d2, d3, d4) < stroke || Math.min(b1, b2) < barStroke;
      const color = (isFrame || isWon) ? 0xf5f3ec : 0x2d5444;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
