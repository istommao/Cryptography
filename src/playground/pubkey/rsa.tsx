import React, { useMemo, useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Panel,
  Row,
  Field,
  NumIn,
  KV,
  Note,
  Err,
  toB64,
  short,
} from '../../kit';
import {
  modpow,
  modinv,
  gcd,
  isPrime,
  pow,
  OneWayFigure,
  SignFlowFigure,
  SignTool,
  SignAdapter,
} from './common';

/** 图解：RSA 从密钥生成到加解密 */
export const RsaHowFigure = () => (
  <Figure h={262} caption="RSA 三步：造密钥 → 用公钥加密 → 用私钥解密">
    <Box
      x={18}
      y={16}
      w={136}
      h={48}
      tone="secret"
      title="素数 p、q"
      sub="随机挑选，保密"
      size={14}
    />
    <Arrow x1={157} y1={40} x2={171} y2={40} />
    <Box x={174} y={16} w={136} h={48} tone="public" title="n = p × q" sub="模数，公开" size={14} />
    <Arrow x1={313} y1={40} x2={327} y2={40} />
    <Box x={330} y={16} w={136} h={48} tone="secret" title="φ = (p−1)(q−1)" sub="保密" size={13} />
    <Arrow x1={469} y1={40} x2={483} y2={40} />
    <Box
      x={486}
      y={16}
      w={136}
      h={48}
      tone="plain"
      title="e·d ≡ 1 (mod φ)"
      sub="选 e，求出 d"
      size={13}
    />

    <Arrow x1={242} y1={66} x2={228} y2={100} />
    <Arrow x1={554} y1={66} x2={452} y2={100} />
    <Box
      x={150}
      y={102}
      w={150}
      h={46}
      tone="public"
      title="公钥 (n, e)"
      sub="发给所有人"
      size={14}
    />
    <Box
      x={340}
      y={102}
      w={150}
      h={46}
      tone="secret"
      title="私钥 (n, d)"
      sub="自己藏好"
      size={14}
    />

    <Arrow x1={200} y1={150} x2={200} y2={192} tone="public" dashed />
    <Arrow x1={440} y1={150} x2={440} y2={192} tone="secret" dashed />

    <Box x={25} y={194} w={70} h={48} tone="data" title="明文 m" size={14} />
    <Arrow x1={98} y1={218} x2={112} y2={218} />
    <Box
      x={115}
      y={194}
      w={150}
      h={48}
      tone="public"
      title={pow('c = m', 'e', ' mod n')}
      sub="加密：用公钥"
      size={14}
    />
    <Arrow x1={268} y1={218} x2={282} y2={218} />
    <Box x={285} y={194} w={70} h={48} tone="cipher" title="密文 c" size={14} />
    <Arrow x1={358} y1={218} x2={372} y2={218} />
    <Box
      x={375}
      y={194}
      w={150}
      h={48}
      tone="secret"
      title={pow('m = c', 'd', ' mod n')}
      sub="解密：用私钥"
      size={14}
    />
    <Arrow x1={528} y1={218} x2={542} y2={218} />
    <Box x={545} y={194} w={70} h={48} tone="data" title="明文 m" size={14} />
  </Figure>
);

/** 图解：RSA 的安全性来自大数分解难题 */
export const RsaKeyFigure = () => (
  <OneWayFigure
    left={{
      title: '两个大素数 p、q',
      sub: '各 1024 位',
      tone: 'secret',
      note: '🔒 私钥的核心，绝不外传',
    }}
    right={{
      title: 'n = p × q',
      sub: '2048 位 ≈ 617 位十进制',
      tone: 'public',
      note: '📢 公钥的一部分，可以公开',
    }}
    fwd="相乘：一瞬间"
    back="分解：至今无人做到"
    caption="RSA 的安全性来自「大数分解难题」：乘起来容易，拆回去极难"
  />
);

/** 图解：RSA-OAEP 加密流程 */
export const RsaOaepFigure = () => (
  <Figure h={128} caption="OAEP 先给明文混入随机数再做 RSA 运算：同一明文每次加密结果都不同">
    <Box x={12} y={22} w={64} h={48} tone="data" title="明文" size={14} />
    <Arrow x1={79} y1={46} x2={97} y2={46} />
    <Box x={100} y={22} w={104} h={48} tone="plain" title="OAEP 填充" sub="混入随机数" size={14} />
    <Arrow x1={207} y1={46} x2={225} y2={46} />
    <Box x={228} y={22} w={100} h={48} tone="public" title="公钥加密" sub="对方的公钥" size={14} />
    <Arrow x1={331} y1={46} x2={349} y2={46} />
    <Box x={352} y={22} w={64} h={48} tone="cipher" title="密文" size={14} />
    <Arrow x1={419} y1={46} x2={437} y2={46} />
    <Box x={440} y={22} w={100} h={48} tone="secret" title="私钥解密" sub="去掉填充" size={14} />
    <Arrow x1={543} y1={46} x2={561} y2={46} />
    <Box x={564} y={22} w={64} h={48} tone="data" title="明文" size={14} />
    <Txt x={320} y={102} muted size={12.5}>
      2048 位密钥 + SHA-256 一次最多加密 190 字节 —— 大文件请用混合加密
    </Txt>
  </Figure>
);

/** 图解：RSA 签名与验签 */
export const RsaSignFigure = () => (
  <SignFlowFigure
    steps={[
      { title: '哈希', sub: 'SHA-256', tone: 'hash', w: 96 },
      { title: 'PSS 填充', sub: '混入随机盐', tone: 'plain', w: 110 },
      { title: '私钥运算', sub: pow('S = x', 'd', ' mod n'), tone: 'secret', w: 130 },
      { title: '签名 S', tone: 'hash', w: 84 },
    ]}
    verifyTitle="公钥验签"
    verifySub={pow('S', 'e', ' mod n，再比对哈希')}
    caption="签名 = 用私钥对消息摘要做运算；验签 = 用公钥还原并比对摘要"
  />
);

/** 工具：小素数玩具 RSA */
export const RsaToyTool = () => {
  const [p, setP] = useState(61);
  const [q, setQ] = useState(53);
  const [e, setE] = useState(17);
  const [m, setM] = useState(65);

  const r = useMemo(() => {
    if (!isPrime(p) || !isPrime(q)) return { err: 'p 和 q 都必须是素数（如 61、53、101、113）' };
    if (p === q) return { err: 'p 和 q 不能相同' };
    const n = p * q;
    const phi = (p - 1) * (q - 1);
    if (e < 3 || e >= phi || gcd(e, phi) !== 1)
      return { err: `e 必须与 φ = ${phi} 互素，且 1 < e < φ（试试 3、5、7、17、65537）` };
    if (m < 0 || m >= n) return { err: `明文 m 必须小于 n = ${n}` };
    const d = modinv(e, phi);
    const c = modpow(BigInt(m), BigInt(e), BigInt(n));
    const back = modpow(c, BigInt(d), BigInt(n));
    // 攻击者：试除法分解 n
    let tries = 0;
    for (let i = 2; i * i <= n; i++) {
      tries++;
      if (n % i === 0) break;
    }
    return { n, phi, d, c: String(c), back: String(back), tries };
  }, [p, q, e, m]);

  return (
    <Panel title="玩具 RSA" desc="用两位数的素数走一遍完整流程">
      <Row>
        <Field label="素数 p">
          <NumIn value={p} onChange={setP} min={3} max={9973} />
        </Field>
        <Field label="素数 q">
          <NumIn value={q} onChange={setQ} min={3} max={9973} />
        </Field>
        <Field label="公钥指数 e">
          <NumIn value={e} onChange={setE} min={3} max={99999989} />
        </Field>
        <Field label="明文 m（一个数）">
          <NumIn value={m} onChange={setM} min={0} max={99999989} />
        </Field>
      </Row>
      {'err' in r ? (
        <Err>{r.err}</Err>
      ) : (
        <>
          <KV
            items={[
              ['① 模数', `n = p × q = ${p} × ${q} = ${r.n}`],
              ['② 欧拉函数', `φ = (p−1)(q−1) = ${r.phi}`],
              ['③ 私钥指数', `d = e⁻¹ mod φ = ${r.d}　（验算：${e} × ${r.d} mod ${r.phi} = 1）`],
              ['④ 加密', `c = ${m}^${e} mod ${r.n} = ${r.c}`],
              ['⑤ 解密', `m = ${r.c}^${r.d} mod ${r.n} = ${r.back}`],
            ]}
          />
          <Note>
            🕵️ 攻击者只知道公钥 (n = {r.n}, e = {e})：用试除法 {r.tries} 次就把 n 分解出来了。真实的
            n 有 2048 位（617 位十进制），而公开的分解纪录（2020 年的 RSA-250）只有 829 位。
          </Note>
        </>
      )}
    </Panel>
  );
};

// ───────────── 工具：WebCrypto RSA-PSS ─────────────
const PSS = { name: 'RSA-PSS', saltLength: 32 };

const pssAdapter: SignAdapter<CryptoKeyPair> = {
  title: 'RSA-PSS 签名与验签',
  desc: '2048 位 · SHA-256 · 浏览器原生 WebCrypto',
  gen: () =>
    crypto.subtle.generateKey(
      {
        name: 'RSA-PSS',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-256',
      },
      true,
      ['sign', 'verify'],
    ) as Promise<CryptoKeyPair>,
  pub: async (k) => short(toB64(await crypto.subtle.exportKey('spki', k.publicKey)), 44, 20),
  pubLabel: '公钥（SPKI / Base64，已截断）',
  sign: async (k, msg) => new Uint8Array(await crypto.subtle.sign(PSS, k.privateKey, msg)),
  verify: (k, sig, msg) => crypto.subtle.verify(PSS, k.publicKey, sig, msg),
  show: (sig) => [
    ['长度', `${sig.length} 字节（= 密钥长度 2048 位）`],
    ['Base64', short(toB64(sig), 56, 24)],
  ],
  note: 'PSS 每次签名都会混入新的随机盐：点"再签一次"，同一消息的签名完全不同，但都能通过验签。',
};

export const RsaPssTool = () => <SignTool a={pssAdapter} />;
