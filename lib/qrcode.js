// Generator QR Code (ISO/IEC 18004, Byte mode, ECC Level M, versi 1-10) & Barcode Code 128B tanpa dependensi eksternal.

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    EXP[i + 255] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
}

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
}

function rsGenerator(deg) {
  let poly = [1];
  for (let i = 0; i < deg; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, ecLen) {
  const gen = rsGenerator(ecLen);
  const res = new Uint8Array(data.length + ecLen);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

// [versi, totalCW, ecPerBlok, g1Blok, g1Data, g2Blok, g2Data, posisiAlignment, sisaBit]
const SPECS_M = [
  [1, 26, 10, 1, 16, 0, 0, [], 0],
  [2, 44, 16, 1, 28, 0, 0, [6, 18], 7],
  [3, 70, 26, 1, 44, 0, 0, [6, 22], 7],
  [4, 100, 18, 2, 32, 0, 0, [6, 26], 7],
  [5, 134, 24, 2, 43, 0, 0, [6, 30], 7],
  [6, 172, 16, 4, 27, 0, 0, [6, 34], 7],
  [7, 196, 18, 4, 31, 0, 0, [6, 22, 38], 0],
  [8, 242, 22, 2, 38, 2, 39, [6, 24, 42], 0],
  [9, 292, 22, 3, 36, 2, 37, [6, 26, 46], 0],
  [10, 346, 26, 4, 43, 1, 44, [6, 28, 50], 0],
];

const MASK_FN = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function bchFormat(mask) {
  // ECC M = 00
  const data = mask & 7;
  let d = data << 10;
  for (let i = 4; i >= 0; i--) {
    if (d & (1 << (i + 10))) d ^= 0x537 << i;
  }
  return ((data << 10) | d) ^ 0x5412;
}

function golayVersion(ver) {
  let d = ver << 12;
  for (let i = 5; i >= 0; i--) {
    if (d & (1 << (i + 12))) d ^= 0x1f25 << i;
  }
  return (ver << 12) | d;
}

function penalty(mat, n) {
  let score = 0;
  for (let r = 0; r < n; r++) {
    let runC = 1, runR = 1;
    for (let c = 1; c < n; c++) {
      if (mat[r][c] === mat[r][c - 1]) runR++;
      else { if (runR >= 5) score += runR - 2; runR = 1; }
      if (mat[c][r] === mat[c - 1][r]) runC++;
      else { if (runC >= 5) score += runC - 2; runC = 1; }
    }
    if (runR >= 5) score += runR - 2;
    if (runC >= 5) score += runC - 2;
  }
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = mat[r][c];
      if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) score += 3;
    }
  }
  const pat = (a, i) =>
    (a(i) && !a(i + 1) && a(i + 2) && a(i + 3) && a(i + 4) && !a(i + 5) && a(i + 6) &&
      ((i >= 4 && !a(i - 1) && !a(i - 2) && !a(i - 3) && !a(i - 4)) ||
        (i + 10 < n && !a(i + 7) && !a(i + 8) && !a(i + 9) && !a(i + 10))));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c <= n - 7; c++) {
      if (pat((k) => mat[r][k], c)) score += 40;
      if (pat((k) => mat[k][r], c)) score += 40;
    }
  }
  let dark = 0;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (mat[r][c]) dark++;
  const pct = (dark * 100) / (n * n);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

export function buatQrMatrix(text) {
  const bytes = new TextEncoder().encode(String(text ?? ""));
  let spec = null;
  for (const s of SPECS_M) {
    const dataCap = s[3] * s[4] + s[5] * s[6];
    const lenBits = s[0] < 10 ? 8 : 16;
    const neededBits = 4 + lenBits + bytes.length * 8;
    if (neededBits <= dataCap * 8) {
      spec = s;
      break;
    }
  }
  if (!spec) throw new Error("Teks QR terlalu panjang.");

  const [ver, , ecLen, g1B, g1D, g2B, g2D, alignPos] = spec;
  const totalDataBytes = g1B * g1D + g2B * g2D;
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, ver < 10 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);
  const term = Math.min(4, totalDataBytes * 8 - bits.length);
  for (let i = 0; i < term; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCW = new Uint8Array(totalDataBytes);
  for (let i = 0; i < bits.length / 8; i++) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i * 8 + j];
    dataCW[i] = v;
  }
  let padIdx = 0;
  for (let i = bits.length / 8; i < totalDataBytes; i++) {
    dataCW[i] = padIdx++ % 2 === 0 ? 0xec : 0x11;
  }

  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (let i = 0; i < g1B; i++) {
    const blk = dataCW.slice(offset, offset + g1D);
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecLen));
    offset += g1D;
  }
  for (let i = 0; i < g2B; i++) {
    const blk = dataCW.slice(offset, offset + g2D);
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecLen));
    offset += g2D;
  }

  const finalBits = [];
  const maxDataLen = Math.max(g1D, g2D);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) for (let b = 7; b >= 0; b--) finalBits.push((blk[i] >> b) & 1);
    }
  }
  for (let i = 0; i < ecLen; i++) {
    for (const blk of ecBlocks) {
      for (let b = 7; b >= 0; b--) finalBits.push((blk[i] >> b) & 1);
    }
  }

  const n = ver * 4 + 17;
  const base = Array.from({ length: n }, () => new Int8Array(n).fill(-1));
  const reserved = Array.from({ length: n }, () => new Uint8Array(n));

  const setRes = (r, c, v) => {
    if (r >= 0 && r < n && c >= 0 && c < n) {
      base[r][c] = v ? 1 : 0;
      reserved[r][c] = 1;
    }
  };

  const finder = (sr, sc) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        setRes(sr + r, sc + c, inBox && (border || center));
      }
    }
  };

  finder(0, 0);
  finder(0, n - 7);
  finder(n - 7, 0);

  for (let i = 8; i < n - 8; i++) {
    setRes(6, i, i % 2 === 0);
    setRes(i, 6, i % 2 === 0);
  }

  for (const ar of alignPos) {
    for (const ac of alignPos) {
      if ((ar <= 8 && ac <= 8) || (ar <= 8 && ac >= n - 9) || (ar >= n - 9 && ac <= 8)) continue;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          setRes(ar + r, ac + c, Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0));
        }
      }
    }
  }

  setRes(4 * ver + 9, 8, true);

  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      reserved[8][i] = 1;
      reserved[i][8] = 1;
    }
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][n - 1 - i] = 1;
    reserved[n - 1 - i][8] = 1;
  }

  if (ver >= 7) {
    const vBits = golayVersion(ver);
    for (let i = 0; i < 18; i++) {
      const bit = (vBits >> i) & 1;
      const r = Math.floor(i / 3);
      const c = n - 11 + (i % 3);
      setRes(r, c, bit);
      setRes(c, r, bit);
    }
  }

  // Tempatkan bit data zig-zag
  let bitIdx = 0;
  let up = true;
  for (let col = n - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < n; step++) {
      const r = up ? n - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!reserved[r][c]) {
          base[r][c] = bitIdx < finalBits.length ? finalBits[bitIdx++] : 0;
        }
      }
    }
    up = !up;
  }

  let bestMat = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const mat = base.map((row, r) =>
      Array.from(row, (v, c) => (reserved[r][c] ? v : v ^ (MASK_FN[mask](r, c) ? 1 : 0)))
    );
    const fmt = bchFormat(mask);
    for (let i = 0; i < 15; i++) {
      const b = (fmt >> i) & 1;
      // Vertikal (LSB i=0 di (0,8) .. bit 7 di (8,8), bit 8..14 di (n-7..n-1,8))
      if (i < 6) mat[i][8] = b;
      else if (i < 8) mat[i + 1][8] = b;
      else mat[n - 15 + i][8] = b;

      // Horizontal (LSB i=0 di (8,n-1) .. bit 7 di (8,n-8), bit 8..14 di (8,7..0))
      if (i < 8) mat[8][n - 1 - i] = b;
      else if (i < 9) mat[8][7] = b;
      else mat[8][14 - i] = b;
    }
    const sc = penalty(mat, n);
    if (sc < bestScore) {
      bestScore = sc;
      bestMat = mat;
    }
  }
  return bestMat;
}

// Tabel pola Code 128 (nilai 0..106)
const C128 = [
  "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
  "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
  "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
  "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
  "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
  "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
  "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
  "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
  "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
  "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
  "114131","311141","411131","211412","211214","211232","2331112"
];

export function buatCode128Bars(text) {
  const s = String(text ?? "").replace(/[^\x20-\x7e]/g, "");
  const vals = [104]; // Start Code B
  let checksum = 104;
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i) - 32;
    vals.push(code);
    checksum += code * (i + 1);
  }
  vals.push(checksum % 103);
  vals.push(106); // Stop

  const bars = [];
  let x = 0;
  for (const v of vals) {
    const pat = C128[v];
    for (let i = 0; i < pat.length; i++) {
      const w = Number(pat[i]);
      if (i % 2 === 0) bars.push([x, w]);
      x += w;
    }
  }
  return { width: x, bars };
}
