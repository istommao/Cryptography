// 协议板块的纯逻辑（不依赖 DOM，便于用测试向量验证）
import { hmac } from '@noble/hashes/hmac';
import { sha1 } from '@noble/hashes/sha1';
import { sha256, sha512 } from '@noble/hashes/sha2';
import { utf8, fromUtf8, toHex, fromB64, toB64Url } from '../../kit/bytes';

// ───────────────────────── Base32（RFC 4648）─────────────────────────

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export const base32Encode = (bytes: Uint8Array): string => {
  let bits = 0;
  let value = 0;
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
};

/** 解码 Base32：忽略空格、连字符、= 填充与大小写 */
export const base32Decode = (text: string): Uint8Array => {
  const s = text.toUpperCase().replace(/[\s=-]/g, '');
  if (!s) throw new Error('密钥不能为空');
  const out: number[] = [];
  let bits = 0;
  let value = 0;
  for (let i = 0; i < s.length; i++) {
    const idx = B32.indexOf(s[i]);
    if (idx < 0) throw new Error(`"${s[i]}" 不是 Base32 字符（只允许 A–Z 和 2–7）`);
    value = ((value << 5) | idx) & 0xfff;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
};

// ───────────────────────── HOTP / TOTP（RFC 4226 / 6238）─────────────────────────

export type OtpAlg = 'SHA1' | 'SHA256' | 'SHA512';
const HASHES = { SHA1: sha1, SHA256: sha256, SHA512: sha512 };

export type OtpDetail = {
  code: string;
  counter: number;
  /** 完整的 HMAC（十六进制） */
  mac: string;
  /** 动态截断：偏移量 = MAC 最后一个字节的低 4 位 */
  offset: number;
  /** 从偏移处取出的 4 字节（十六进制） */
  slice: string;
  /** 去掉最高位后的 31 位整数 */
  num: number;
};

export const hotp = (
  key: Uint8Array,
  counter: number,
  digits = 6,
  alg: OtpAlg = 'SHA1',
): OtpDetail => {
  // 计数器编码成 8 字节大端
  const msg = new Uint8Array(8);
  let hi = Math.floor(counter / 0x100000000);
  let lo = counter >>> 0;
  for (let i = 7; i >= 4; i--) {
    msg[i] = lo & 0xff;
    lo >>>= 8;
  }
  for (let i = 3; i >= 0; i--) {
    msg[i] = hi & 0xff;
    hi >>>= 8;
  }
  const mac = hmac(HASHES[alg], key, msg);
  const offset = mac[mac.length - 1] & 0x0f;
  const num =
    ((mac[offset] & 0x7f) * 0x1000000 +
      (mac[offset + 1] << 16) +
      (mac[offset + 2] << 8) +
      mac[offset + 3]) >>>
    0;
  const code = String(num % Math.pow(10, digits)).padStart(digits, '0');
  return {
    code,
    counter,
    mac: toHex(mac),
    offset,
    slice: toHex(mac.slice(offset, offset + 4)),
    num,
  };
};

/** unixSeconds：Unix 时间（秒）；period：时间片长度（秒） */
export const totp = (
  key: Uint8Array,
  unixSeconds: number,
  period = 30,
  digits = 6,
  alg: OtpAlg = 'SHA1',
): OtpDetail => hotp(key, Math.floor(unixSeconds / period), digits, alg);

// ───────────────────────── JWT（HS256）─────────────────────────

const b64urlJson = (obj: any) => toB64Url(utf8(JSON.stringify(obj)));

export const jwtSignHS256 = (
  payload: any,
  secret: string,
  header: any = { alg: 'HS256', typ: 'JWT' },
) => {
  const input = `${b64urlJson(header)}.${b64urlJson(payload)}`;
  return `${input}.${toB64Url(hmac(sha256, utf8(secret), utf8(input)))}`;
};

export type JwtParts = {
  header: any;
  payload: any;
  headerRaw: string;
  payloadRaw: string;
  signature: string;
  signingInput: string;
};

export const jwtDecode = (token: string): JwtParts => {
  const parts = token.trim().split('.');
  if (parts.length !== 3) throw new Error('JWT 应该是用 "." 分隔的三段');
  const parse = (seg: string, name: string) => {
    try {
      return JSON.parse(fromUtf8(fromB64(seg)));
    } catch (e) {
      throw new Error(`${name} 不是合法的 Base64URL(JSON)`);
    }
  };
  return {
    header: parse(parts[0], 'Header'),
    payload: parse(parts[1], 'Payload'),
    headerRaw: parts[0],
    payloadRaw: parts[1],
    signature: parts[2],
    signingInput: `${parts[0]}.${parts[1]}`,
  };
};

/** 用密钥重新计算 HMAC-SHA256，并做"常数时间"比较 */
export const jwtVerifyHS256 = (token: string, secret: string): boolean => {
  const { signingInput, signature } = jwtDecode(token);
  const expect = toB64Url(hmac(sha256, utf8(secret), utf8(signingInput)));
  if (expect.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expect.length; i++) diff |= expect.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
};

// ───────────────────────── Signal 对称棘轮 ─────────────────────────

/** 链密钥 → (消息密钥, 下一把链密钥)。常量 0x01 / 0x02 与 Signal 规范一致 */
export const ratchetStep = (chainKey: Uint8Array) => ({
  messageKey: hmac(sha256, chainKey, new Uint8Array([1])),
  nextChainKey: hmac(sha256, chainKey, new Uint8Array([2])),
});

/** DH 棘轮的简化演示：把一段新的 DH 结果混进去，得到一条全新的链 */
export const dhRatchet = (chainKey: Uint8Array, dhOutput: Uint8Array) =>
  hmac(sha256, chainKey, dhOutput);

// ───────────────────────── ASN.1 DER 解析 ─────────────────────────

export type Asn1Node = {
  /** 类别：0 通用 1 应用 2 上下文 3 私有 */
  cls: number;
  constructed: boolean;
  tagNum: number;
  /** 头部（标签+长度）字节数 */
  hl: number;
  /** 内容字节数 */
  len: number;
  /** 显示用的类型名，如 SEQUENCE / [0] */
  name: string;
  /** 显示用的值（基本类型） */
  value?: string;
  /** OID 的人类可读名字等补充说明 */
  note?: string;
  children?: Asn1Node[];
  /** children 是从 OCTET STRING / BIT STRING 的内容里再解析出来的 */
  encapsulated?: boolean;
};

const UNIVERSAL: Record<number, string> = {
  1: 'BOOLEAN',
  2: 'INTEGER',
  3: 'BIT STRING',
  4: 'OCTET STRING',
  5: 'NULL',
  6: 'OBJECT IDENTIFIER',
  10: 'ENUMERATED',
  12: 'UTF8String',
  16: 'SEQUENCE',
  17: 'SET',
  18: 'NumericString',
  19: 'PrintableString',
  20: 'T61String',
  22: 'IA5String',
  23: 'UTCTime',
  24: 'GeneralizedTime',
  26: 'VisibleString',
  30: 'BMPString',
};

export const OIDS: Record<string, string> = {
  '2.5.4.3': 'commonName (CN)',
  '2.5.4.5': 'serialNumber',
  '2.5.4.6': 'countryName (C)',
  '2.5.4.7': 'localityName (L)',
  '2.5.4.8': 'stateOrProvinceName (ST)',
  '2.5.4.10': 'organizationName (O)',
  '2.5.4.11': 'organizationalUnitName (OU)',
  '1.2.840.113549.1.9.1': 'emailAddress',
  '1.2.840.113549.1.1.1': 'rsaEncryption',
  '1.2.840.113549.1.1.5': 'sha1WithRSAEncryption',
  '1.2.840.113549.1.1.10': 'RSASSA-PSS',
  '1.2.840.113549.1.1.11': 'sha256WithRSAEncryption',
  '1.2.840.113549.1.1.12': 'sha384WithRSAEncryption',
  '1.2.840.113549.1.1.13': 'sha512WithRSAEncryption',
  '1.2.840.10045.2.1': 'ecPublicKey',
  '1.2.840.10045.3.1.7': 'P-256 (prime256v1)',
  '1.3.132.0.34': 'P-384 (secp384r1)',
  '1.3.132.0.35': 'P-521 (secp521r1)',
  '1.3.132.0.10': 'secp256k1',
  '1.2.840.10045.4.3.2': 'ecdsa-with-SHA256',
  '1.2.840.10045.4.3.3': 'ecdsa-with-SHA384',
  '1.2.840.10045.4.3.4': 'ecdsa-with-SHA512',
  '1.3.101.110': 'X25519',
  '1.3.101.112': 'Ed25519',
  '1.2.156.10197.1.301': 'SM2',
  '1.2.156.10197.1.501': 'SM2 with SM3',
  '2.16.840.1.101.3.4.2.1': 'SHA-256',
  '2.16.840.1.101.3.4.2.2': 'SHA-384',
  '2.16.840.1.101.3.4.2.3': 'SHA-512',
  '2.16.840.1.101.3.4.3.17': 'ML-DSA-44',
  '2.16.840.1.101.3.4.3.18': 'ML-DSA-65',
  '2.16.840.1.101.3.4.3.19': 'ML-DSA-87',
  '2.5.29.14': 'subjectKeyIdentifier',
  '2.5.29.15': 'keyUsage',
  '2.5.29.17': 'subjectAltName (SAN)',
  '2.5.29.19': 'basicConstraints',
  '2.5.29.31': 'cRLDistributionPoints',
  '2.5.29.32': 'certificatePolicies',
  '2.5.29.35': 'authorityKeyIdentifier',
  '2.5.29.37': 'extKeyUsage',
  '1.3.6.1.5.5.7.1.1': 'authorityInfoAccess',
  '1.3.6.1.5.5.7.3.1': 'serverAuth',
  '1.3.6.1.5.5.7.3.2': 'clientAuth',
  '1.3.6.1.5.5.7.48.1': 'OCSP',
  '1.3.6.1.5.5.7.48.2': 'caIssuers',
  '1.3.6.1.4.1.11129.2.4.2': 'SCT 列表（证书透明度）',
  '2.23.140.1.2.1': 'domain-validated (DV)',
};

const decodeOid = (b: Uint8Array): string => {
  const parts: number[] = [];
  let v = 0;
  for (let i = 0; i < b.length; i++) {
    v = v * 128 + (b[i] & 0x7f);
    if (!(b[i] & 0x80)) {
      if (parts.length === 0) {
        const first = v < 40 ? 0 : v < 80 ? 1 : 2;
        parts.push(first, v - first * 40);
      } else parts.push(v);
      v = 0;
    }
  }
  return parts.join('.');
};

const decodeTime = (s: string, utc: boolean): string => {
  const m = utc
    ? /^(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)?Z$/.exec(s)
    : /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)?Z$/.exec(s);
  if (!m) return s;
  const year = utc ? (Number(m[1]) < 50 ? '20' : '19') + m[1] : m[1];
  return `${year}-${m[2]}-${m[3]} ${m[4]}:${m[5]}:${m[6] || '00'} UTC`;
};

const printable = (b: Uint8Array) => b.length > 0 && b.every((x) => x >= 0x20 && x < 0x7f);

const hexPreview = (b: Uint8Array, max = 24) =>
  toHex(b.slice(0, max)).replace(/(..)(?=.)/g, '$1 ') + (b.length > max ? ' …' : '');

const parseNodes = (buf: Uint8Array, start: number, end: number, depth: number): Asn1Node[] => {
  if (depth > 32) throw new Error('嵌套层数过深');
  const nodes: Asn1Node[] = [];
  let p = start;
  while (p < end) {
    const head = p;
    const first = buf[p++];
    const cls = first >> 6;
    const constructed = !!(first & 0x20);
    let tagNum = first & 0x1f;
    if (tagNum === 0x1f) {
      tagNum = 0;
      let b: number;
      do {
        if (p >= end) throw new Error('标签被截断');
        b = buf[p++];
        tagNum = tagNum * 128 + (b & 0x7f);
      } while (b & 0x80);
    }
    if (p >= end) throw new Error('缺少长度字节');
    let len = buf[p++];
    if (len === 0x80) throw new Error('DER 不允许不定长编码');
    if (len & 0x80) {
      const n = len & 0x7f;
      if (n > 4 || p + n > end) throw new Error('长度字段不合法');
      len = 0;
      for (let i = 0; i < n; i++) len = len * 256 + buf[p++];
    }
    if (p + len > end) throw new Error('内容长度超出数据范围');
    const body = buf.subarray(p, p + len);
    const node: Asn1Node = {
      cls,
      constructed,
      tagNum,
      hl: p - head,
      len,
      name: cls === 0 ? UNIVERSAL[tagNum] || `UNIVERSAL ${tagNum}` : `[${tagNum}]`,
    };
    if (constructed) {
      node.children = parseNodes(buf, p, p + len, depth + 1);
    } else if (cls === 0) {
      switch (tagNum) {
        case 1:
          node.value = body[0] ? 'TRUE' : 'FALSE';
          break;
        case 2:
        case 10:
          if (len <= 6) {
            let v = 0;
            for (let i = 0; i < len; i++) v = v * 256 + body[i];
            node.value = String(v);
          } else node.value = hexPreview(body);
          break;
        case 3: {
          const bits = body.subarray(1);
          node.value = hexPreview(bits);
          node.note = `${bits.length * 8 - (body[0] || 0)} 位`;
          tryEncapsulated(node, bits, depth);
          break;
        }
        case 4:
          node.value = hexPreview(body);
          tryEncapsulated(node, body, depth);
          break;
        case 5:
          node.value = '';
          break;
        case 6: {
          const oid = decodeOid(body);
          node.value = oid;
          node.note = OIDS[oid];
          break;
        }
        case 23:
        case 24:
          node.value = decodeTime(fromUtf8(body), tagNum === 23);
          break;
        case 12:
        case 18:
        case 19:
        case 20:
        case 22:
        case 26:
          node.value = fromUtf8(body);
          break;
        default:
          node.value = hexPreview(body);
      }
    } else {
      // 上下文标签的基本类型（如 SAN 里的 dNSName [2]）：能当文本就当文本
      node.value = printable(body) ? fromUtf8(body) : hexPreview(body);
    }
    nodes.push(node);
    p += len;
  }
  return nodes;
};

/** OCTET STRING / BIT STRING 里常常再包一层 DER（扩展、ECDSA 签名…），能完整解析就展开 */
function tryEncapsulated(node: Asn1Node, body: Uint8Array, depth: number) {
  if (body.length < 2) return;
  const t = body[0];
  // 只接受看起来像 SEQUENCE / SET / 常见基本类型开头的内容，降低误判
  if (![0x30, 0x31, 0x02, 0x03, 0x04, 0x0c, 0x16].includes(t)) return;
  try {
    const kids = parseNodes(body, 0, body.length, depth + 1);
    if (kids.length === 1) {
      node.children = kids;
      node.encapsulated = true;
    }
  } catch (e) {
    // 不是嵌套的 DER，按原始字节显示
  }
}

export const parseDer = (der: Uint8Array): Asn1Node => {
  const nodes = parseNodes(der, 0, der.length, 0);
  if (nodes.length !== 1) throw new Error('顶层应当只有一个 ASN.1 对象');
  return nodes[0];
};

/** PEM（-----BEGIN …-----）/ 纯 Base64 / 十六进制 → DER 字节 */
export const pemToDer = (text: string): { der: Uint8Array; label: string } => {
  const t = text.trim();
  if (!t) throw new Error('请粘贴 PEM 内容');
  const m = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/.exec(t);
  if (m) return { der: fromB64(m[2]), label: m[1] };
  if (/^[0-9a-fA-F\s]+$/.test(t)) {
    const h = t.replace(/\s+/g, '');
    const out = new Uint8Array(h.length >> 1);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(h.substr(i * 2, 2), 16);
    return { der: out, label: 'HEX' };
  }
  return { der: fromB64(t), label: 'BASE64' };
};

// ───────────────────────── X.509 摘要 ─────────────────────────

export type CertSummary = {
  version: string;
  serial: string;
  sigAlg: string;
  issuer: string;
  subject: string;
  notBefore: string;
  notAfter: string;
  keyAlg: string;
  san: string[];
  isCA: boolean;
  selfSigned: boolean;
};

const SHORT: Record<string, string> = {
  '2.5.4.3': 'CN',
  '2.5.4.6': 'C',
  '2.5.4.7': 'L',
  '2.5.4.8': 'ST',
  '2.5.4.10': 'O',
  '2.5.4.11': 'OU',
};

const nameToString = (name: Asn1Node): string =>
  (name.children || [])
    .map((rdn) =>
      (rdn.children || [])
        .map((atv) => {
          const [oid, val] = atv.children || [];
          return `${SHORT[oid?.value || ''] || oid?.value}=${val?.value}`;
        })
        .join('+'),
    )
    .join(', ');

const algName = (alg?: Asn1Node): string => {
  const kids = alg?.children || [];
  const main = kids[0]?.note || kids[0]?.value || '?';
  const param = kids[1]?.tagNum === 6 && kids[1]?.cls === 0 ? kids[1].note || kids[1].value : '';
  return param ? `${main} · ${param}` : main;
};

const findExt = (exts: Asn1Node[], oid: string): Asn1Node | undefined => {
  const ext = exts.find((e) => e.children?.[0]?.value === oid);
  // Extension ::= SEQUENCE { extnID, critical?, extnValue OCTET STRING }
  const val = ext?.children?.[ext.children.length - 1];
  return val?.children?.[0];
};

/** 从解析好的树里取出证书的关键信息；结构对不上时返回 null */
export const certSummary = (root: Asn1Node): CertSummary | null => {
  try {
    const tbs = root.children![0].children!;
    const hasVersion = tbs[0].cls === 2 && tbs[0].tagNum === 0;
    const f = hasVersion ? tbs.slice(1) : tbs;
    const [serial, sigAlg, issuer, validity, subject, spki] = f;
    if (!spki || validity.children!.length !== 2) return null;
    const extWrap = f.find((n) => n.cls === 2 && n.tagNum === 3);
    const exts = extWrap?.children?.[0]?.children || [];
    const san = (findExt(exts, '2.5.29.17')?.children || []).map((n) => n.value || '');
    const bc = findExt(exts, '2.5.29.19');
    const issuerStr = nameToString(issuer);
    const subjectStr = nameToString(subject);
    return {
      version: hasVersion ? `v${Number(tbs[0].children![0].value) + 1}` : 'v1',
      serial: serial.value || '',
      sigAlg: algName(sigAlg),
      issuer: issuerStr,
      subject: subjectStr,
      notBefore: validity.children![0].value || '',
      notAfter: validity.children![1].value || '',
      keyAlg: algName(spki.children![0]),
      san,
      isCA: !!bc?.children?.some((n) => n.cls === 0 && n.tagNum === 1 && n.value === 'TRUE'),
      selfSigned: issuerStr === subjectStr,
    };
  } catch (e) {
    return null;
  }
};

export const SAMPLE_CERT = `-----BEGIN CERTIFICATE-----
MIIB3zCCAYWgAwIBAgIUG111pfLxItuTK6ezsXe5QI1r2g0wCgYIKoZIzj0EAwIw
QDELMAkGA1UEBhMCQ04xGjAYBgNVBAoMEUNyeXB0byBQbGF5Z3JvdW5kMRUwEwYD
VQQDDAxleGFtcGxlLnRlc3QwHhcNMjYxMjIzMTIzMjE4WhcNMjcwMjA4MTIzMjE4
WjBAMQswCQYDVQQGEwJDTjEaMBgGA1UECgwRQ3J5cHRvIFBsYXlncm91bmQxFTAT
BgNVBAMMDGV4YW1wbGUudGVzdDBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABDXk
yVYFvHRhHzTZcwEht0l+mpxm/GZdZv8FY+6Ft25zYcXlnJyvGBST+GaIdJ47pkar
LnE1Onq6j2KE3FA1ouijXTBbMB0GA1UdDgQWBBRlmfRx/47nTMP+l1hIaVqh0oSp
lTAPBgNVHRMBAf8EBTADAQH/MCkGA1UdEQQiMCCCDGV4YW1wbGUudGVzdIIQd3d3
LmV4YW1wbGUudGVzdDAKBggqhkjOPQQDAgNIADBFAiEA3T7f4TiiL4e0vJ7Fhe0w
nhoeBDB5adEnv0lkpZi492YCIDATrk4dJ83MIp9iJewdPRPDfK1DPKSRAspNTgMx
QXZ2
-----END CERTIFICATE-----`;

// ───────────────────────── TLS 密码套件名拆解 ─────────────────────────

export type Level = 'ok' | 'warn' | 'bad' | 'info';
export type SuitePart = { text: string; role: string; desc: string; level: Level };
export type SuiteInfo = { parts: SuitePart[]; tls13: boolean; level: Level; verdict: string };

const KX_TOKENS = [
  'ECDHE',
  'EECDH',
  'DHE',
  'EDH',
  'ECDH',
  'DH',
  'RSA',
  'ECDSA',
  'PSK',
  'DSS',
  'ADH',
  'AECDH',
  'ANON',
];

/** 同时认识 IANA 名（TLS_…_WITH_…）与 OpenSSL 名（ECDHE-RSA-…） */
export const parseSuite = (name: string): SuiteInfo => {
  const raw = name.trim();
  if (!raw) throw new Error('请输入密码套件名');
  const sep = raw.includes('_') ? '_' : '-';
  const t = raw
    .toUpperCase()
    .split(/[_\-\s]+/)
    .filter(Boolean);
  const iana = t[0] === 'TLS' || t[0] === 'SSL';
  if (iana) t.shift();
  const withIdx = t.indexOf('WITH');
  let pre: string[] = [];
  let post: string[];
  if (withIdx >= 0) {
    pre = t.slice(0, withIdx);
    post = t.slice(withIdx + 1);
  } else if (iana) {
    post = t;
  } else {
    let i = 0;
    while (i < t.length && KX_TOKENS.includes(t[i])) i++;
    pre = t.slice(0, i);
    post = t.slice(i);
  }
  const tls13 = iana && withIdx < 0;
  if (!post.length) throw new Error('没认出加密算法部分');

  const parts: SuitePart[] = [];

  // ① 密钥交换 / 认证（只有 TLS 1.2 及更早的名字里有）
  if (tls13) {
    parts.push({
      text: '（名字里没有）',
      role: '密钥交换 + 签名',
      desc: 'TLS 1.3 的套件名只管"加密 + 哈希"；密钥交换与签名通过扩展另行协商，而且一定具备前向保密',
      level: 'info',
    });
  } else {
    const kx = pre[0];
    const auth = pre[1];
    if (!kx || (kx === 'RSA' && !auth)) {
      parts.push({
        text: kx || '（省略 = RSA）',
        role: '密钥交换 + 认证',
        desc: '静态 RSA 密钥交换：没有前向保密，私钥一旦泄露，录下的历史流量全部可解；TLS 1.3 已移除',
        level: 'bad',
      });
    } else {
      if (kx === 'ECDHE' || kx === 'EECDH')
        parts.push({
          text: kx,
          role: '密钥交换',
          desc: '临时椭圆曲线 DH：每次连接换新密钥，具备前向保密',
          level: 'ok',
        });
      else if (kx === 'DHE' || kx === 'EDH')
        parts.push({
          text: kx,
          role: '密钥交换',
          desc: '临时有限域 DH：有前向保密，但慢、参数容易配错，建议换 ECDHE',
          level: 'warn',
        });
      else if (kx === 'PSK')
        parts.push({
          text: kx,
          role: '密钥交换 + 认证',
          desc: '预共享密钥：双方事先约好同一把密钥，常见于物联网',
          level: 'info',
        });
      else if (kx === 'ADH' || kx === 'AECDH' || kx === 'ANON')
        parts.push({
          text: kx,
          role: '密钥交换',
          desc: '匿名 DH：完全不验证身份，中间人可以随意冒充',
          level: 'bad',
        });
      else
        parts.push({
          text: kx,
          role: '密钥交换',
          desc: '静态 DH / ECDH：没有前向保密',
          level: 'bad',
        });

      if (auth === 'RSA')
        parts.push({
          text: auth,
          role: '身份认证',
          desc: '服务器出示 RSA 证书，并用对应私钥签名来证明身份',
          level: 'ok',
        });
      else if (auth === 'ECDSA')
        parts.push({
          text: auth,
          role: '身份认证',
          desc: '服务器出示 ECDSA 证书，并用对应私钥签名来证明身份',
          level: 'ok',
        });
      else if (auth === 'PSK')
        parts.push({ text: auth, role: '身份认证', desc: '用预共享密钥证明身份', level: 'info' });
      else if (auth === 'DSS')
        parts.push({ text: auth, role: '身份认证', desc: 'DSA 签名：已淘汰', level: 'bad' });
      else if (auth === 'ANON')
        parts.push({
          text: auth,
          role: '身份认证',
          desc: '匿名：完全不验证身份，中间人可以随意冒充',
          level: 'bad',
        });
      else if (auth)
        parts.push({ text: auth, role: '身份认证', desc: '未识别的认证方式', level: 'info' });
    }
  }

  // ② 加密算法
  const hashTok =
    /^(SHA\d*|MD5|SM3)$/.test(post[post.length - 1]) && post.length > 1
      ? post[post.length - 1]
      : '';
  const cipherToks = hashTok ? post.slice(0, -1) : post;
  const c = cipherToks.join('-');
  const bits = (/(128|192|256)/.exec(c) || [])[1];
  const keyDesc = bits ? `${bits} 位密钥，` : '';
  let aead = false;
  if (c.includes('CHACHA20')) {
    aead = true;
    parts.push({
      text: cipherToks.join(sep),
      role: '加密数据',
      desc: 'ChaCha20 流密码 + Poly1305 认证：AEAD，没有 AES 硬件加速的设备上尤其快',
      level: 'ok',
    });
  } else if (c.includes('GCM') || c.includes('CCM')) {
    aead = true;
    parts.push({
      text: cipherToks.join(sep),
      role: '加密数据',
      desc: `${keyDesc}${c.includes('GCM') ? 'GCM' : 'CCM'} 模式：AEAD，加密的同时防篡改`,
      level: 'ok',
    });
  } else if (c.includes('3DES') || c.includes('CBC3')) {
    parts.push({
      text: cipherToks.join(sep),
      role: '加密数据',
      desc: '3DES：分组只有 64 位（Sweet32 攻击），已禁用',
      level: 'bad',
    });
  } else if (c.includes('RC4')) {
    parts.push({
      text: cipherToks.join(sep),
      role: '加密数据',
      desc: 'RC4：输出有统计偏差，RFC 7465 已禁止在 TLS 中使用',
      level: 'bad',
    });
  } else if (c.includes('NULL')) {
    parts.push({
      text: cipherToks.join(sep),
      role: '加密数据',
      desc: 'NULL：根本不加密',
      level: 'bad',
    });
  } else if (/^DES/.test(c) || c.includes('EXPORT')) {
    parts.push({
      text: cipherToks.join(sep),
      role: '加密数据',
      desc: '56 位 DES / 出口级弱密码：可被暴力破解',
      level: 'bad',
    });
  } else if (/AES|CAMELLIA|ARIA|SM4|CBC/.test(c)) {
    parts.push({
      text: cipherToks.join(sep),
      role: '加密数据',
      desc: `${keyDesc}CBC 模式 + HMAC：不是 AEAD，历史上屡遭填充类攻击（POODLE、Lucky13）`,
      level: 'warn',
    });
  } else {
    parts.push({
      text: cipherToks.join(sep),
      role: '加密数据',
      desc: '未识别的加密算法',
      level: 'info',
    });
  }

  // ③ 哈希
  if (hashTok) {
    if (hashTok === 'MD5')
      parts.push({ text: hashTok, role: '消息认证', desc: 'HMAC-MD5：早已淘汰', level: 'bad' });
    else if (aead)
      parts.push({
        text: hashTok,
        role: '密钥派生',
        desc: `${hashTok === 'SHA' ? 'SHA-1' : hashTok.replace('SHA', 'SHA-')}：握手阶段派生密钥（${
          tls13 ? 'HKDF' : 'PRF'
        }）用的哈希`,
        level: 'ok',
      });
    else if (hashTok === 'SHA')
      parts.push({
        text: hashTok,
        role: '消息认证',
        desc: 'HMAC-SHA1 给每条记录做认证：尚未被攻破，但属于过时组合',
        level: 'warn',
      });
    else
      parts.push({
        text: hashTok,
        role: '消息认证',
        desc: `HMAC-${hashTok.replace('SHA', 'SHA-')} 给每条记录做认证`,
        level: 'ok',
      });
  }

  const level: Level = parts.some((p) => p.level === 'bad')
    ? 'bad'
    : parts.some((p) => p.level === 'warn')
    ? 'warn'
    : 'ok';
  const verdict =
    level === 'bad'
      ? '⛔ 含有已不安全的成分，应当禁用'
      : level === 'warn'
      ? '⚠️ 还能用但已过时，建议换成 ECDHE + AEAD 的组合'
      : tls13
      ? '✅ TLS 1.3 套件，放心使用'
      : '✅ TLS 1.2 下的推荐组合（ECDHE + AEAD）';
  return { parts, tls13, level, verdict };
};
