import React from 'react';
import { Figure, Box, Txt, Arrow, Actor, Cards, Card, Tag, Tone } from '../kit';

/** 密码学的四个目标 */
export const GoalsFigure = () => {
  const items: [string, string, string, string, Tone][] = [
    ['🔒', '机密性', '别人看不懂', '→ 加密', 'cipher'],
    ['🧾', '完整性', '内容没被改过', '→ 哈希 / MAC', 'hash'],
    ['🪪', '身份认证', '对面确实是你', '→ 签名 / 证书', 'public'],
    ['✍️', '不可否认', '事后赖不掉', '→ 数字签名', 'key'],
  ];
  return (
    <Figure h={176} caption="密码学要解决的四件事 —— 后面所有算法都在为它们服务">
      {items.map(([icon, name, say, how, tone], i) => {
        const x = 15 + i * 156;
        return (
          <React.Fragment key={name}>
            <Box x={x} y={14} w={142} h={148} tone={tone} r={12} />
            <Txt x={x + 71} y={52} size={26}>
              {icon}
            </Txt>
            <Txt x={x + 71} y={86} size={17} bold tone={tone}>
              {name}
            </Txt>
            <Txt x={x + 71} y={112} size={13} tone={tone}>
              {say}
            </Txt>
            <Txt x={x + 71} y={140} size={13} bold tone={tone}>
              {how}
            </Txt>
          </React.Fragment>
        );
      })}
    </Figure>
  );
};

/** 密码学全景：按"有没有密钥、几把密钥"分三大类 */
export const MapFigure = () => {
  const cols: { head: string; sub: string; tone: Tone; items: [string, string][] }[] = [
    {
      head: '不需要密钥',
      sub: '谁都能算',
      tone: 'hash',
      items: [
        ['哈希函数', 'SHA-2 · SHA-3 · BLAKE3'],
        ['随机数', 'CSPRNG'],
        ['编码', 'Base64 · Hex'],
      ],
    },
    {
      head: '对称：一把钥匙',
      sub: '双方共享同一个秘密',
      tone: 'key',
      items: [
        ['加密', 'AES · ChaCha20 · SM4'],
        ['消息认证', 'HMAC'],
        ['认证加密 AEAD', 'AES-GCM · ChaCha20-Poly'],
        ['密钥派生', 'HKDF · Argon2'],
      ],
    },
    {
      head: '非对称：一对钥匙',
      sub: '公钥公开，私钥自己留',
      tone: 'public',
      items: [
        ['密钥交换', 'DH · X25519 · ML-KEM'],
        ['公钥加密', 'RSA-OAEP · HPKE'],
        ['数字签名', 'Ed25519 · ECDSA · ML-DSA'],
      ],
    },
  ];
  return (
    <Figure h={384} caption="一张图看全密码学：三类基础零件，拼成协议，再往前是前沿方向">
      {cols.map((c, ci) => {
        const x = 15 + ci * 207;
        return (
          <React.Fragment key={c.head}>
            <Box x={x} y={12} w={196} h={46} tone={c.tone} title={c.head} sub={c.sub} r={10} />
            {c.items.map(([t, s], i) => (
              <Box key={t} x={x} y={68 + i * 54} w={196} h={46} title={t} sub={s} size={14} />
            ))}
          </React.Fragment>
        );
      })}
      <Box
        x={15}
        y={292}
        w={610}
        h={36}
        tone="data"
        title="协议与应用：TLS · Signal · X.509 证书 · JWT · 一次性口令"
        size={14}
      />
      <Box
        x={15}
        y={336}
        w={610}
        h={36}
        tone="cipher"
        title="前沿：后量子密码 · 零知识证明 · 安全多方计算 · 同态加密"
        size={14}
      />
    </Figure>
  );
};

/** 一次 HTTPS 访问把所有零件串起来 */
export const HttpsFigure = () => {
  const steps: [string, string, string, Tone][] = [
    ['① 验明身份', '证书 + 数字签名', 'X.509 · ECDSA', 'public'],
    ['② 协商密钥', '密钥交换', 'X25519MLKEM768', 'key'],
    ['③ 派生密钥', '密钥派生', 'HKDF', 'hash'],
    ['④ 加密通信', '认证加密', 'AES-GCM', 'cipher'],
  ];
  return (
    <Figure h={212} caption="打开一个 https:// 网页的几百毫秒里，这四类算法依次登场">
      <Actor x={90} y={40} emoji="🧑‍💻" name="浏览器" />
      <Actor x={550} y={40} emoji="🖥️" name="网站" />
      <Arrow x1={122} y1={40} x2={518} y2={40} both label="TLS 1.3 握手" />
      {steps.map(([n, what, algo, tone], i) => {
        const x = 16 + i * 156;
        return (
          <React.Fragment key={n}>
            <Box x={x} y={104} w={140} h={94} tone={tone} r={10} />
            <Txt x={x + 70} y={130} bold tone={tone} size={15}>
              {n}
            </Txt>
            <Txt x={x + 70} y={156} tone={tone} size={13}>
              {what}
            </Txt>
            <Txt x={x + 70} y={180} tone={tone} size={12.5} mono>
              {algo}
            </Txt>
          </React.Fragment>
        );
      })}
    </Figure>
  );
};

/** 攻击很少正面破解算法 */
export const PyramidFigure = () => {
  const layers: [string, string, Tone, number][] = [
    ['数学算法', '极少被正面攻破', 'public', 220],
    ['协议设计', 'POODLE · KRACK', 'public', 310],
    ['代码实现', 'Heartbleed · goto fail · 时序侧信道', 'key', 400],
    ['使用方式', 'ECB · nonce 重用 · 弱随机数 · 硬编码密钥', 'secret', 500],
    ['人与流程', '弱口令 · 钓鱼 · 密钥管理混乱', 'secret', 590],
  ];
  return (
    <Figure h={262} caption="越往下越容易出事：真实世界的攻击很少硬碰算法，而是绕过它">
      {layers.map(([t, s, tone, w], i) => (
        <Box key={t} x={320 - w / 2} y={12 + i * 48} w={w} h={42} tone={tone} title={t} sub={s} />
      ))}
    </Figure>
  );
};

/** 红绿灯：哪些能用、哪些只为兼容、哪些别再用 */
export const TrafficFigure = () => {
  const cols: { title: string; tone: Tone; items: string[] }[] = [
    {
      title: '✅ 放心用',
      tone: 'public',
      items: [
        'AES-GCM',
        'ChaCha20-Poly1305',
        'SHA-256 / SHA-512',
        'SHA-3',
        'BLAKE3',
        'HMAC',
        'HKDF',
        'Argon2id',
        'X25519',
        'Ed25519',
        'ECDSA P-256',
        'ML-KEM',
        'ML-DSA',
        'TLS 1.3',
        'SM2 / SM3 / SM4',
      ],
    },
    {
      title: '⚠️ 仅为兼容',
      tone: 'key',
      items: [
        'RSA-2048',
        'RSA PKCS#1 v1.5 签名',
        'AES-CBC + HMAC',
        'TLS 1.2',
        'PBKDF2',
        'bcrypt',
        'HMAC-SHA1',
        'RIPEMD-160',
      ],
    },
    {
      title: '⛔ 别再用',
      tone: 'secret',
      items: [
        'MD5',
        'SHA-1',
        'DES',
        '3DES',
        'RC4',
        'ECB 模式',
        'RSA-1024',
        '教科书 RSA',
        'DSA',
        'SSL · TLS 1.0 / 1.1',
        'Math.random()',
      ],
    },
  ];
  return (
    <div className="ck-traffic">
      {cols.map((c) => (
        <div key={c.title} className={`ck-col ck-t-${c.tone}`}>
          <div className="ck-col-title">{c.title}</div>
          <div className="ck-chips">
            {c.items.map((x) => (
              <Tag key={x} tone={c.tone}>
                {x}
              </Tag>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

/** 各板块入口卡片 */
export const SectionCards = () => (
  <Cards>
    <Card
      icon="🏛️"
      title="古典密码"
      desc="凯撒 · 维吉尼亚 · Enigma"
      href="/playground/classical/caesar"
    />
    <Card
      icon="🔤"
      title="编码与随机数"
      desc="Base64 · CSPRNG"
      href="/playground/basics/encoding"
    />
    <Card
      icon="🧬"
      title="哈希函数"
      desc="SHA-2 · SHA-3 · BLAKE3"
      href="/playground/hash/overview"
    />
    <Card icon="🏷️" title="消息认证码" desc="HMAC" href="/playground/mac/hmac" />
    <Card
      icon="🔐"
      title="对称加密"
      desc="AES · ChaCha20 · AEAD"
      href="/playground/symmetric/overview"
    />
    <Card
      icon="🧂"
      title="口令与密钥派生"
      desc="Argon2 · scrypt · HKDF"
      href="/playground/kdf/password"
    />
    <Card icon="🤝" title="密钥交换" desc="Diffie-Hellman · X25519" href="/playground/kex/dh" />
    <Card icon="🔑" title="RSA" desc="原理 · 加密 · 签名" href="/playground/rsa/how" />
    <Card
      icon="➰"
      title="椭圆曲线与签名"
      desc="ECDSA · Ed25519 · secp256k1"
      href="/playground/ecc/curve"
    />
    <Card icon="🇨🇳" title="国密算法" desc="SM2 · SM3 · SM4" href="/playground/sm2" />
    <Card
      icon="🌐"
      title="协议与应用"
      desc="TLS 1.3 · 证书 · JWT · Signal"
      href="/playground/protocol/tls"
    />
    <Card
      icon="⚛️"
      title="后量子密码"
      desc="ML-KEM · ML-DSA · 迁移"
      href="/playground/pqc/quantum"
    />
    <Card
      icon="🧪"
      title="前沿密码学"
      desc="零知识 · 多方计算 · 同态"
      href="/playground/advanced/zkp"
    />
  </Cards>
);
