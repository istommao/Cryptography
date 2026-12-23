// 教学用 AES-128：逐步记录状态矩阵的变化（不要用于生产，生产请用 WebCrypto）
// 状态按列存放：第 i 个字节位于 第 (i % 4) 行、第 floor(i / 4) 列

/** GF(2^8) 上乘以 x（即 ×2），模 x^8 + x^4 + x^3 + x + 1 */
const xtime = (a: number) => ((a << 1) ^ (a & 0x80 ? 0x1b : 0)) & 0xff;

const gmul = (a: number, b: number) => {
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    a = xtime(a);
    b >>= 1;
  }
  return p;
};

/** S 盒：先求乘法逆元，再做仿射变换 */
export const SBOX: Uint8Array = (() => {
  const box = new Uint8Array(256);
  for (let x = 0; x < 256; x++) {
    let inv = 0;
    if (x) for (let y = 1; y < 256; y++) if (gmul(x, y) === 1) inv = y;
    let s = inv;
    for (let i = 1; i <= 4; i++) s ^= ((inv << i) | (inv >> (8 - i))) & 0xff;
    box[x] = s ^ 0x63;
  }
  return box;
})();

export const subBytes = (s: Uint8Array) => s.map((b) => SBOX[b]);

/** 第 r 行循环左移 r 个字节 */
export const shiftRows = (s: Uint8Array) => {
  const o = new Uint8Array(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[r + 4 * c] = s[r + 4 * ((c + r) % 4)];
  return o;
};

/** 每一列乘以固定矩阵 [2 3 1 1; 1 2 3 1; 1 1 2 3; 3 1 1 2] */
export const mixColumns = (s: Uint8Array) => {
  const o = new Uint8Array(16);
  for (let c = 0; c < 4; c++) {
    const [a0, a1, a2, a3] = [s[4 * c], s[4 * c + 1], s[4 * c + 2], s[4 * c + 3]];
    o[4 * c] = gmul(a0, 2) ^ gmul(a1, 3) ^ a2 ^ a3;
    o[4 * c + 1] = a0 ^ gmul(a1, 2) ^ gmul(a2, 3) ^ a3;
    o[4 * c + 2] = a0 ^ a1 ^ gmul(a2, 2) ^ gmul(a3, 3);
    o[4 * c + 3] = gmul(a0, 3) ^ a1 ^ a2 ^ gmul(a3, 2);
  }
  return o;
};

export const addRoundKey = (s: Uint8Array, k: Uint8Array) => s.map((b, i) => b ^ k[i]);

/** 密钥扩展：16 字节密钥 → 11 把轮密钥 */
export const expandKey = (key: Uint8Array): Uint8Array[] => {
  if (key.length !== 16) throw new Error('本演示只支持 AES-128：密钥必须是 16 字节');
  const w = new Uint8Array(176);
  w.set(key);
  let rcon = 1;
  for (let i = 16; i < 176; i += 4) {
    let t = [w[i - 4], w[i - 3], w[i - 2], w[i - 1]];
    if (i % 16 === 0) {
      t = [SBOX[t[1]] ^ rcon, SBOX[t[2]], SBOX[t[3]], SBOX[t[0]]];
      rcon = xtime(rcon);
    }
    for (let j = 0; j < 4; j++) w[i + j] = w[i - 16 + j] ^ t[j];
  }
  return Array.from({ length: 11 }, (_, r) => w.slice(16 * r, 16 * r + 16));
};

export type AesOp = 'Input' | 'AddRoundKey' | 'SubBytes' | 'ShiftRows' | 'MixColumns';

export type AesStep = {
  /** 0 = 初始轮密钥加，1~10 = 正式轮 */
  round: number;
  op: AesOp;
  before: Uint8Array;
  after: Uint8Array;
  roundKey?: Uint8Array;
};

/** 加密一个 16 字节分组，返回每一步的前后状态（共 40 步） */
export const aesTrace = (plain: Uint8Array, key: Uint8Array): AesStep[] => {
  if (plain.length !== 16) throw new Error('明文分组必须是 16 字节');
  const rk = expandKey(key);
  const steps: AesStep[] = [];
  let s = plain;
  const push = (round: number, op: AesOp, after: Uint8Array, roundKey?: Uint8Array) => {
    steps.push({ round, op, before: s, after, roundKey });
    s = after;
  };
  push(0, 'AddRoundKey', addRoundKey(s, rk[0]), rk[0]);
  for (let r = 1; r <= 10; r++) {
    push(r, 'SubBytes', subBytes(s));
    push(r, 'ShiftRows', shiftRows(s));
    if (r < 10) push(r, 'MixColumns', mixColumns(s));
    push(r, 'AddRoundKey', addRoundKey(s, rk[r]), rk[r]);
  }
  return steps;
};
