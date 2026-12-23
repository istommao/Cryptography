// 字节 / 编码小工具（全站工具共用）

export const utf8 = (s: string): Uint8Array => new TextEncoder().encode(s);

export const fromUtf8 = (b: Uint8Array): string => new TextDecoder().decode(b);

export const toHex = (b: Uint8Array | ArrayBuffer): string =>
  Array.from(b instanceof Uint8Array ? b : new Uint8Array(b), (x) =>
    x.toString(16).padStart(2, '0'),
  ).join('');

/** 解析十六进制（忽略空白与 0x 前缀），非法输入抛错 */
export const fromHex = (hex: string): Uint8Array => {
  const h = hex.replace(/\s+/g, '').replace(/^0x/i, '');
  if (h.length % 2 !== 0 || /[^0-9a-f]/i.test(h)) throw new Error('不是合法的十六进制字符串');
  const out = new Uint8Array(h.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(h.substr(i * 2, 2), 16);
  return out;
};

export const toB64 = (b: Uint8Array | ArrayBuffer): string => {
  const u = b instanceof Uint8Array ? b : new Uint8Array(b);
  let s = '';
  for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
  return btoa(s);
};

/** 解析 Base64 / Base64URL */
export const fromB64 = (b64: string): Uint8Array => {
  let t = b64.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  while (t.length % 4) t += '=';
  let s: string;
  try {
    s = atob(t);
  } catch (e) {
    throw new Error('不是合法的 Base64 字符串');
  }
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
};

export const toB64Url = (b: Uint8Array | ArrayBuffer): string =>
  toB64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export const randomBytes = (n: number): Uint8Array => {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return b;
};

export const concatBytes = (...arrs: Uint8Array[]): Uint8Array => {
  const out = new Uint8Array(arrs.reduce((n, a) => n + a.length, 0));
  let o = 0;
  for (const a of arrs) {
    out.set(a, o);
    o += a.length;
  }
  return out;
};

/** 把字节显示成 8 位二进制串，用空格分隔 */
export const toBits = (b: Uint8Array): string =>
  Array.from(b, (x) => x.toString(2).padStart(8, '0')).join(' ');

/** 长串截断显示：abcdef…123456 */
export const short = (s: string, head = 16, tail = 8): string =>
  s.length <= head + tail + 1 ? s : `${s.slice(0, head)}…${s.slice(-tail)}`;
