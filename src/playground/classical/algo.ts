// 古典密码的纯算法（无 UI 依赖，便于用测试向量验证）

export const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// ───────── 替换密码 ─────────

/** key 为 26 个字母的排列：明文 A..Z 依次换成 key[0..25] */
export const isPermutation = (key: string) =>
  key.length === 26 && ALPHA.split('').every((ch) => key.toUpperCase().includes(ch));

export const substitute = (text: string, key: string, decrypt = false) => {
  const K = key.toUpperCase();
  return text.replace(/[a-z]/gi, (ch) => {
    const up = ch.toUpperCase();
    const out = decrypt ? ALPHA[K.indexOf(up)] : K[ALPHA.indexOf(up)];
    return ch === up ? out : out.toLowerCase();
  });
};

/** 英文字母标准频率（%） */
export const ENGLISH_FREQ: Record<string, number> = {
  E: 12.7,
  T: 9.06,
  A: 8.17,
  O: 7.51,
  I: 6.97,
  N: 6.75,
  S: 6.33,
  H: 6.09,
  R: 5.99,
  D: 4.25,
  L: 4.03,
  C: 2.78,
  U: 2.76,
  M: 2.41,
  W: 2.36,
  F: 2.23,
  G: 2.02,
  Y: 1.97,
  P: 1.93,
  B: 1.49,
  V: 0.98,
  K: 0.77,
  J: 0.15,
  X: 0.15,
  Q: 0.1,
  Z: 0.07,
};

/** 统计字母频率（%），按从高到低排序 */
export const letterFreq = (text: string) => {
  const count: Record<string, number> = {};
  let total = 0;
  for (const ch of text.toUpperCase()) {
    if (ch >= 'A' && ch <= 'Z') {
      count[ch] = (count[ch] || 0) + 1;
      total++;
    }
  }
  return ALPHA.split('')
    .map((ch) => ({ label: ch, value: total ? ((count[ch] || 0) / total) * 100 : 0 }))
    .sort((a, b) => b.value - a.value || (a.label < b.label ? -1 : 1));
};

/** 重合指数 Index of Coincidence */
export const indexOfCoincidence = (text: string) => {
  const count = new Array(26).fill(0);
  let n = 0;
  for (const ch of text.toUpperCase()) {
    if (ch >= 'A' && ch <= 'Z') {
      count[ch.charCodeAt(0) - 65]++;
      n++;
    }
  }
  if (n < 2) return 0;
  return count.reduce((s, c) => s + c * (c - 1), 0) / (n * (n - 1));
};

// ───────── 维吉尼亚 ─────────

/** 非字母原样保留且不消耗密钥 */
export const vigenere = (text: string, key: string, decrypt = false) => {
  const shifts = key
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .split('')
    .map((ch) => ch.charCodeAt(0) - 65);
  if (!shifts.length) return text;
  let i = 0;
  return text.replace(/[a-z]/gi, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    const k = shifts[i++ % shifts.length] * (decrypt ? -1 : 1);
    return String.fromCharCode(((ch.charCodeAt(0) - base + k + 26) % 26) + base);
  });
};

// ───────── 栅栏密码 ─────────

/** 第 i 个字符落在第几栏（之字形） */
export const railOf = (i: number, rails: number) => {
  if (rails < 2) return 0;
  const period = 2 * (rails - 1);
  const p = i % period;
  return p < rails ? p : period - p;
};

export const railEncrypt = (text: string, rails: number) => {
  const chars = Array.from(text);
  const rows: string[][] = Array.from({ length: rails }, () => []);
  chars.forEach((ch, i) => rows[railOf(i, rails)].push(ch));
  return rows.map((r) => r.join('')).join('');
};

export const railDecrypt = (cipher: string, rails: number) => {
  const chars = Array.from(cipher);
  const n = chars.length;
  const order: number[] = [];
  for (let r = 0; r < rails; r++) {
    for (let i = 0; i < n; i++) if (railOf(i, rails) === r) order.push(i);
  }
  const out = new Array<string>(n);
  order.forEach((pos, k) => (out[pos] = chars[k]));
  return out.join('');
};

// ───────── Enigma I ─────────

export const ROTORS: Record<string, { wiring: string; notch: string }> = {
  I: { wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notch: 'Q' },
  II: { wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE', notch: 'E' },
  III: { wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO', notch: 'V' },
};
export const REFLECTOR_B = 'YRUHQSLDPXNGOKMIEBFZCWVJAT';

const idx = (ch: string) => ch.charCodeAt(0) - 65;
const mod26 = (n: number) => ((n % 26) + 26) % 26;

/** 解析插线板："AB CD" → 映射表；非法时抛错 */
export const parsePlugboard = (s: string): number[] => {
  const map = Array.from({ length: 26 }, (_, i) => i);
  const pairs = s
    .toUpperCase()
    .split(/[\s,]+/)
    .filter(Boolean);
  const used = new Set<string>();
  for (const p of pairs) {
    if (!/^[A-Z]{2}$/.test(p) || p[0] === p[1])
      throw new Error(`插线板写法不对："${p}"（应为两个不同字母，如 AB）`);
    if (used.has(p[0]) || used.has(p[1])) throw new Error(`字母重复接线：${p}`);
    used.add(p[0]);
    used.add(p[1]);
    map[idx(p[0])] = idx(p[1]);
    map[idx(p[1])] = idx(p[0]);
  }
  return map;
};

export type EnigmaStep = {
  input: string;
  output: string;
  /** 步进后的转子位置（左中右） */
  pos: string;
  /** 信号路径上的 10 个字母：键→插线板→右→中→左→反射器→左→中→右→插线板(灯) */
  path: string[];
};

/**
 * Enigma I（环位固定为 AAA）。order 为左、中、右三个转子名；start 为三个起始字母。
 * 非字母字符被忽略。
 */
export const enigma = (
  text: string,
  order: [string, string, string],
  start: string,
  plugboard = '',
): EnigmaStep[] => {
  const plug = parsePlugboard(plugboard);
  const rot = order.map((name) => {
    const w = ROTORS[name].wiring.split('').map(idx);
    const inv = new Array<number>(26);
    w.forEach((o, i) => (inv[o] = i));
    return { w, inv, notch: idx(ROTORS[name].notch) };
  });
  const pos = start.toUpperCase().padEnd(3, 'A').slice(0, 3).split('').map(idx);
  const through = (r: number, c: number, back: boolean) => {
    const p = pos[r];
    const table = back ? rot[r].inv : rot[r].w;
    return mod26(table[mod26(c + p)] - p);
  };
  const steps: EnigmaStep[] = [];
  for (const ch of text.toUpperCase()) {
    if (ch < 'A' || ch > 'Z') continue;
    // 先步进（含中间转子的"双重步进"），再通电
    if (pos[1] === rot[1].notch) {
      pos[0] = mod26(pos[0] + 1);
      pos[1] = mod26(pos[1] + 1);
    } else if (pos[2] === rot[2].notch) {
      pos[1] = mod26(pos[1] + 1);
    }
    pos[2] = mod26(pos[2] + 1);

    const path: number[] = [idx(ch)];
    let c = plug[idx(ch)];
    path.push(c);
    for (const r of [2, 1, 0]) path.push((c = through(r, c, false)));
    path.push((c = idx(REFLECTOR_B[c])));
    for (const r of [0, 1, 2]) path.push((c = through(r, c, true)));
    c = plug[c];
    path.push(c);
    steps.push({
      input: ch,
      output: ALPHA[c],
      pos: pos.map((p) => ALPHA[p]).join(''),
      path: path.map((p) => ALPHA[p]),
    });
  }
  return steps;
};
