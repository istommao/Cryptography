import React, { useState } from 'react';
import { Seg, Tag, Tone } from '../kit';

// ───────────────────────── 简史时间线 ─────────────────────────

type Era = 'classic' | 'machine' | 'modern' | 'pq';

const ERAS: { value: Era | 'all'; label: string; tone?: Tone }[] = [
  { value: 'all', label: '全部' },
  { value: 'classic', label: '古典', tone: 'key' },
  { value: 'machine', label: '机械', tone: 'data' },
  { value: 'modern', label: '现代', tone: 'public' },
  { value: 'pq', label: '后量子', tone: 'cipher' },
];

const ERA_TONE: Record<Era, Tone> = {
  classic: 'key',
  machine: 'data',
  modern: 'public',
  pq: 'cipher',
};

const EVENTS: { y: string; t: string; d: string; era: Era; href?: string }[] = [
  {
    y: '约前 1900',
    t: '古埃及的变形象形文字',
    d: '已知最早的"故意写得让人看不懂"',
    era: 'classic',
  },
  {
    y: '前 5 世纪',
    t: '斯巴达密码棒 Scytale',
    d: '把皮带缠在木棒上书写 —— 最早的换位密码',
    era: 'classic',
    href: '/playground/classical/transposition',
  },
  {
    y: '前 1 世纪',
    t: '凯撒密码',
    d: '字母整体平移 3 位',
    era: 'classic',
    href: '/playground/classical/caesar',
  },
  {
    y: '9 世纪',
    t: 'Al-Kindi 发明频率分析',
    d: '所有单表替换密码就此可破',
    era: 'classic',
    href: '/playground/classical/substitution',
  },
  {
    y: '1553',
    t: '维吉尼亚密码',
    d: '用一个单词当密钥的多表替换，三百年后才被攻破',
    era: 'classic',
    href: '/playground/classical/vigenere',
  },
  {
    y: '1883',
    t: 'Kerckhoffs 原则',
    d: '系统的安全只能依赖密钥保密，算法应当公开',
    era: 'classic',
  },
  {
    y: '1917',
    t: 'Vernam 密码 / 一次性密码本',
    d: '密钥与明文等长、只用一次 —— 理论上不可破',
    era: 'machine',
    href: '/playground/classical/otp',
  },
  {
    y: '1918',
    t: 'Enigma 问世',
    d: '转子机械把多表替换做到了极致',
    era: 'machine',
    href: '/playground/classical/enigma',
  },
  {
    y: '1932–1945',
    t: '破解 Enigma',
    d: 'Rejewski 首破；Turing 在布莱切利园造出 Bombe',
    era: 'machine',
    href: '/playground/classical/enigma',
  },
  {
    y: '1949',
    t: 'Shannon《保密系统的通信理论》',
    d: '密码学从技艺变成数学 —— 现代密码学诞生',
    era: 'machine',
  },
  {
    y: '1976',
    t: 'Diffie–Hellman 密钥交换',
    d: '《密码学的新方向》：公钥密码学诞生',
    era: 'modern',
    href: '/playground/kex/dh',
  },
  {
    y: '1977',
    t: 'DES 成为标准 · RSA 发明',
    d: '第一个公开的加密标准，第一个实用的公钥算法',
    era: 'modern',
    href: '/playground/rsa/how',
  },
  {
    y: '1985',
    t: '椭圆曲线密码 · 零知识证明',
    d: '更短的密钥；"证明我知道，却不告诉你"',
    era: 'modern',
    href: '/playground/ecc/curve',
  },
  { y: '1991', t: 'PGP', d: '强加密第一次来到普通人手里', era: 'modern' },
  {
    y: '1994',
    t: 'Shor 算法',
    d: '量子计算机理论上能破解 RSA 与椭圆曲线',
    era: 'modern',
    href: '/playground/pqc/quantum',
  },
  {
    y: '1995',
    t: 'SSL 与 SHA-1',
    d: '网页开始加密',
    era: 'modern',
    href: '/playground/protocol/tls',
  },
  {
    y: '2001',
    t: 'AES 与 SHA-2',
    d: '沿用至今的对称加密和哈希标准',
    era: 'modern',
    href: '/playground/aes/how',
  },
  {
    y: '2004',
    t: '王小云攻破 MD5',
    d: '碰撞可以被人为构造，MD5 从此退出安全用途',
    era: 'modern',
    href: '/playground/hash',
  },
  {
    y: '2008',
    t: 'Bitcoin · ChaCha20',
    d: '哈希 + 签名搭出了去中心化账本',
    era: 'modern',
    href: '/playground/chacha20',
  },
  {
    y: '2009',
    t: '全同态加密',
    d: 'Gentry 首次构造出"在密文上任意计算"的方案',
    era: 'modern',
    href: '/playground/advanced/he',
  },
  {
    y: '2010–2012',
    t: '国密 SM2 / SM3 / SM4',
    d: '中国商用密码标准陆续发布',
    era: 'modern',
    href: '/playground/sm2',
  },
  {
    y: '2011',
    t: 'Ed25519',
    d: '又快又不容易用错的签名算法',
    era: 'modern',
    href: '/playground/ed25519',
  },
  {
    y: '2013',
    t: 'Signal 协议',
    d: '双棘轮让端到端加密成为聊天软件标配',
    era: 'modern',
    href: '/playground/protocol/signal',
  },
  {
    y: '2015',
    t: 'SHA-3 · Argon2 · Let’s Encrypt',
    d: '新哈希标准、口令哈希竞赛冠军、免费证书',
    era: 'modern',
    href: '/playground/kdf/argon2',
  },
  {
    y: '2017',
    t: 'SHA-1 碰撞（SHAttered）',
    d: 'Google 与 CWI 公布两份 SHA-1 相同的 PDF',
    era: 'modern',
    href: '/playground/hash/sha1',
  },
  {
    y: '2018',
    t: 'TLS 1.3',
    d: '更快的握手，砍掉所有老旧算法',
    era: 'modern',
    href: '/playground/protocol/tls',
  },
  {
    y: '2016–2022',
    t: 'NIST 后量子算法征集',
    d: '六年三轮，选出 Kyber、Dilithium、Falcon、SPHINCS+',
    era: 'pq',
    href: '/playground/pqc/quantum',
  },
  {
    y: '2024',
    t: '首批后量子标准',
    d: 'FIPS 203 ML-KEM · 204 ML-DSA · 205 SLH-DSA',
    era: 'pq',
    href: '/playground/pqc/mlkem',
  },
  { y: '2025', t: 'HQC 入选', d: '基于编码的备用 KEM，与格密码互为保险', era: 'pq' },
  {
    y: '2026',
    t: '混合密钥交换成为标准',
    d: 'RFC 10024：X25519MLKEM768 进入 TLS 1.3，主流浏览器默认开启',
    era: 'pq',
    href: '/playground/pqc/migration',
  },
  {
    y: '2030 → 2035',
    t: 'RSA / ECC 退场时间表',
    d: 'NIST：2030 年后弃用，2035 年后禁用',
    era: 'pq',
    href: '/playground/pqc/migration',
  },
];

export const Timeline = () => {
  const [era, setEra] = useState<Era | 'all'>('all');
  const list = EVENTS.filter((e) => era === 'all' || e.era === era);
  return (
    <div className="ck-timeline-wrap">
      <Seg
        value={era}
        onChange={setEra}
        options={ERAS.map((e) => ({ value: e.value, label: e.label }))}
      />
      <ol className="ck-timeline">
        {list.map((e) => (
          <li key={e.y + e.t} className={`ck-t-${ERA_TONE[e.era]}`}>
            <span className="ck-tl-year">{e.y}</span>
            <span className="ck-tl-dot" />
            <span className="ck-tl-body">
              {e.href ? <a href={e.href}>{e.t}</a> : <b>{e.t}</b>}
              <small>{e.d}</small>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
};

// ───────────────────────── 选型向导 ─────────────────────────

const CHOICES: {
  key: string;
  label: string;
  best: string[];
  alt: string[];
  avoid: string[];
  why: string;
  href: string;
}[] = [
  {
    key: 'encrypt',
    label: '加密数据',
    best: ['AES-256-GCM', 'ChaCha20-Poly1305'],
    alt: ['XChaCha20-Poly1305', 'AES-GCM-SIV'],
    avoid: ['ECB', '裸 CBC / CTR', 'DES / 3DES', 'RC4'],
    why: '一定要用"认证加密"（AEAD）：既保密，又能发现篡改。同一把密钥下 nonce 绝不能重复。',
    href: '/playground/symmetric/aead',
  },
  {
    key: 'password',
    label: '存用户口令',
    best: ['Argon2id'],
    alt: ['scrypt', 'bcrypt', 'PBKDF2（合规场景）'],
    avoid: ['明文', 'MD5 / SHA 直接哈希', '只加盐的快哈希'],
    why: '口令熵太低，必须用"故意很慢、很吃内存"的算法，让暴力破解成本飙升。',
    href: '/playground/kdf/password',
  },
  {
    key: 'hash',
    label: '哈希 / 校验',
    best: ['SHA-256', 'SHA-512'],
    alt: ['SHA-3', 'BLAKE3（追求速度）', 'SM3'],
    avoid: ['MD5', 'SHA-1'],
    why: 'MD5 与 SHA-1 都能人为造出碰撞，不能再用于签名、证书、去重。',
    href: '/playground/hash/overview',
  },
  {
    key: 'mac',
    label: '防篡改',
    best: ['HMAC-SHA256'],
    alt: ['直接用 AEAD', 'KMAC'],
    avoid: ['自己拼 H(key ‖ msg)', '用 == 比较标签'],
    why: '哈希只能防意外损坏；防"有人故意改"需要带密钥的 MAC，并用常数时间比较。',
    href: '/playground/mac/hmac',
  },
  {
    key: 'sign',
    label: '数字签名',
    best: ['Ed25519'],
    alt: ['ECDSA P-256', 'RSA-PSS ≥ 3072', 'ML-DSA（后量子）'],
    avoid: ['RSA-1024', 'DSA', 'MD5 / SHA-1 签名'],
    why: 'Ed25519 快、签名短、不依赖每次签名的随机数质量。长期有效的签名开始规划 ML-DSA。',
    href: '/playground/ed25519/signature',
  },
  {
    key: 'kex',
    label: '密钥交换',
    best: ['X25519MLKEM768（混合）'],
    alt: ['X25519', 'ECDH P-256'],
    avoid: ['RSA 密钥传输', '小于 2048 位的 DH'],
    why: '混合 = 经典 + 后量子，任何一个没被破就安全，还能防"先存储、后解密"。',
    href: '/playground/pqc/migration',
  },
  {
    key: 'pke',
    label: '公钥加密',
    best: ['HPKE（X25519 + AEAD）'],
    alt: ['RSA-OAEP ≥ 3072', 'SM2'],
    avoid: ['教科书 RSA', 'RSA PKCS#1 v1.5 加密'],
    why: '公钥只用来"封装"一把随机会话密钥，真正的数据交给对称加密 —— 这就是混合加密。',
    href: '/playground/protocol/envelope',
  },
  {
    key: 'transport',
    label: '传输通道',
    best: ['TLS 1.3'],
    alt: ['TLS 1.2（仅 ECDHE + AEAD）'],
    avoid: ['SSL', 'TLS 1.0 / 1.1', '自己设计握手协议'],
    why: '别自己发明协议。TLS 1.3 砍掉了所有历史包袱，握手只要一个来回。',
    href: '/playground/protocol/tls',
  },
  {
    key: 'mfa',
    label: '二次验证',
    best: ['Passkeys（WebAuthn）'],
    alt: ['TOTP 动态口令'],
    avoid: ['短信验证码作为唯一因素'],
    why: 'TOTP 仍可被钓鱼页面实时转发；Passkeys 把签名绑定到域名，天生抗钓鱼。',
    href: '/playground/protocol/otp',
  },
  {
    key: 'random',
    label: '随机数',
    best: ['操作系统 CSPRNG'],
    alt: ['crypto.getRandomValues', '/dev/urandom'],
    avoid: ['Math.random()', '用时间做种子', '自己写生成器'],
    why: '密钥、nonce、盐的安全性全靠"猜不到"。普通随机数只保证"看起来乱"。',
    href: '/playground/basics/random',
  },
];

const Line: React.FC<{ title: string; tone: Tone; items: string[] }> = ({ title, tone, items }) => (
  <div className="ck-chooser-line">
    <b>{title}</b>
    <span className="ck-chips">
      {items.map((x) => (
        <Tag key={x} tone={tone}>
          {x}
        </Tag>
      ))}
    </span>
  </div>
);

export const Chooser = () => {
  const [key, setKey] = useState('encrypt');
  const c = CHOICES.find((x) => x.key === key) || CHOICES[0];
  return (
    <section className="ck-panel">
      <div className="ck-panel-head">
        <span>🧭 我要做什么？</span>
        <small>点一个场景，看 2026 年的推荐答案</small>
      </div>
      <div className="ck-panel-body">
        <Seg
          value={key}
          onChange={setKey}
          options={CHOICES.map((x) => ({ value: x.key, label: x.label }))}
        />
        <Line title="✅ 首选" tone="public" items={c.best} />
        <Line title="👌 也可以" tone="data" items={c.alt} />
        <Line title="⛔ 别用" tone="secret" items={c.avoid} />
        <div className="ck-note" style={{ fontSize: 14 }}>
          💡 {c.why} <a href={c.href}>去看图解 →</a>
        </div>
      </div>
    </section>
  );
};
