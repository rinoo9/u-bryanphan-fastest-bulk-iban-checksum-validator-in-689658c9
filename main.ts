// Fastest bulk IBAN checksum validator (ISO 13616 mod-97).
// Reads every /input/<id>.in, writes /output/<id>.out, one answer per line:
// "<CC> VALID" or "<CC> INVALID" ("XX" when the first two non-space
// characters are not both ASCII letters). Spaces are stripped and letters
// upper-cased before judging. Byte-level single pass, no per-line allocation.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// VAL[b]: 0..9 for digits, 10..35 for letters (either case), -1 otherwise.
const VAL = new Int16Array(256).fill(-1);
for (let c = 48; c <= 57; c++) VAL[c] = c - 48;
for (let c = 65; c <= 90; c++) VAL[c] = c - 55;
for (let c = 97; c <= 122; c++) VAL[c] = c - 87;

const VALID_TAIL = [32, 86, 65, 76, 73, 68, 10]; // " VALID\n"
const INVALID_TAIL = [32, 73, 78, 86, 65, 76, 73, 68, 10]; // " INVALID\n"

function processBuffer(buf) {
  // Worst case every input byte is its own empty line: 11 output bytes each.
  const out = Buffer.allocUnsafe(buf.length * 11 + 16);
  let o = 0;
  const vals = new Int16Array(34);
  let n = 0; // stripped length of current line
  let ok = 1; // pattern still satisfied
  let cc0 = 88; // 'X'
  let cc1 = 88;
  let ccBad = 0; // either of the first two stripped chars is not a letter
  let pending = 0; // bytes seen since last newline

  const finishLine = () => {
    let valid = 0;
    if (ok === 1 && n >= 15 && n <= 34) {
      let rem = 0;
      for (let i = 4; i < n; i++) {
        const v = vals[i];
        rem = v < 10 ? (rem * 10 + v) % 97 : (rem * 100 + v) % 97;
      }
      for (let i = 0; i < 4; i++) {
        const v = vals[i];
        rem = v < 10 ? (rem * 10 + v) % 97 : (rem * 100 + v) % 97;
      }
      valid = rem === 1 ? 1 : 0;
    }
    if (ccBad === 1 || n < 2) {
      out[o++] = 88;
      out[o++] = 88;
    } else {
      out[o++] = cc0;
      out[o++] = cc1;
    }
    const tail = valid === 1 ? VALID_TAIL : INVALID_TAIL;
    for (let i = 0; i < tail.length; i++) out[o++] = tail[i];
    n = 0;
    ok = 1;
    cc0 = 88;
    cc1 = 88;
    ccBad = 0;
    pending = 0;
  };

  for (let i = 0; i < buf.length; i++) {
    const b = buf[i];
    if (b === 10) {
      finishLine();
      continue;
    }
    pending = 1;
    if (b === 32) continue;
    const v = VAL[b];
    if (n === 0) {
      if (v >= 10) cc0 = b >= 97 ? b - 32 : b;
      else ccBad = 1;
    } else if (n === 1) {
      if (v >= 10) cc1 = b >= 97 ? b - 32 : b;
      else ccBad = 1;
    }
    if (n < 34) vals[n] = v;
    if (v < 0) ok = 0;
    else if (n < 2) { if (v < 10) ok = 0; }
    else if (n < 4) { if (v > 9) ok = 0; }
    n++;
  }
  if (pending === 1) finishLine();
  return out.subarray(0, o);
}

const inDir = process.argv[2] || '/input';
const outDir = process.argv[3] || '/output';
let names;
try {
  names = readdirSync(inDir);
} catch {
  names = [];
}
if (names.length > 0) {
  mkdirSync(outDir, { recursive: true });
  for (const name of names) {
    if (!name.endsWith('.in')) continue;
    const data = readFileSync(inDir + '/' + name);
    writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', processBuffer(data));
  }
}
