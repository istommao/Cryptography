import React, { useMemo, useState } from 'react';
import * as secp from '@noble/secp256k1';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  G,
  Panel,
  Row,
  Field,
  Range,
  Seg,
  KV,
  Note,
  toHex,
  short,
} from '../../kit';
import { pow, SignTool, SignAdapter } from './common';

// ───────────── 图解：实数域上的点加法 ─────────────
// 曲线 y² = x³ − 3x + 4；P(−2, √2)、Q(0, 2)
const f = (x: number) => x * x * x - 3 * x + 4;
const X = (x: number) => 40 + (x + 2.6) * 60;
const Y = (y: number) => 150 - y * 32;

const curvePath = (() => {
  const root = -2.1958;
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const x = root + ((2.72 - root) * i) / 120;
    const y = Math.sqrt(Math.max(0, f(x)));
    top.push(`${X(x).toFixed(1)},${Y(y).toFixed(1)}`);
    bot.push(`${X(x).toFixed(1)},${Y(-y).toFixed(1)}`);
  }
  return `M${top.reverse().join(' L')} L${bot.join(' L')}`;
})();

export const CurveAddFigure = () => {
  const P = [-2, Math.SQRT2];
  const Q = [0, 2];
  const m = (Q[1] - P[1]) / (Q[0] - P[0]);
  const x3 = m * m - P[0] - Q[0];
  const y3 = P[1] + m * (x3 - P[0]);
  const line = (x: number) => P[1] + m * (x - P[0]);
  const pt = (x: number, y: number, tone: any) => (
    <G tone={tone}>
      <circle className="ck-shape" cx={X(x)} cy={Y(y)} r={5.5} />
    </G>
  );
  return (
    <Figure h={300} caption="椭圆曲线上的「加法」是一种几何操作：两点相加，得到的仍是曲线上的点">
      <line className="ck-stroke-border" x1={40} y1={Y(0)} x2={376} y2={Y(0)} strokeWidth={1.2} />
      <line className="ck-stroke-border" x1={X(0)} y1={20} x2={X(0)} y2={280} strokeWidth={1.2} />
      <Txt x={372} y={Y(0) + 16} muted size={12}>
        x
      </Txt>
      <Txt x={X(0) - 10} y={30} muted size={12}>
        y
      </Txt>
      <G tone="plain">
        <path
          className="ck-stroke"
          d={curvePath}
          style={{ strokeWidth: 2.2, stroke: 'var(--ck-text)' }}
        />
      </G>
      <G tone="data">
        <line className="ck-stroke" x1={X(-2.5)} y1={Y(line(-2.5))} x2={X(2.6)} y2={Y(line(2.6))} />
      </G>
      <G tone="secret" dashed>
        <line className="ck-stroke" x1={X(x3)} y1={Y(y3) + 7} x2={X(x3)} y2={Y(-y3) - 7} />
      </G>
      {pt(P[0], P[1], 'data')}
      {pt(Q[0], Q[1], 'data')}
      {pt(x3, y3, 'muted')}
      {pt(x3, -y3, 'secret')}
      <Txt x={X(P[0]) - 4} y={Y(P[1]) - 12} bold tone="data">
        P
      </Txt>
      <Txt x={X(Q[0]) + 12} y={Y(Q[1]) - 10} bold tone="data">
        Q
      </Txt>
      <Txt x={X(x3) - 16} y={Y(y3) - 13} bold muted>
        R′
      </Txt>
      <Txt x={X(x3) + 11} y={Y(-y3) - 2} bold tone="secret" anchor="start">
        P + Q
      </Txt>

      <Box
        x={412}
        y={34}
        w={212}
        h={50}
        tone="data"
        title="① 连接 P 和 Q"
        sub="画一条直线"
        size={14}
      />
      <Box
        x={412}
        y={98}
        w={212}
        h={50}
        tone="muted"
        title="② 找到第三个交点 R′"
        sub="直线必与曲线再交一次"
        size={14}
      />
      <Box
        x={412}
        y={162}
        w={212}
        h={50}
        tone="secret"
        title="③ 上下翻转得到 P + Q"
        sub="关于 x 轴对称"
        size={14}
      />
      <Txt x={518} y={242} muted size={12.5}>
        P 自己加自己（2P）改用切线
      </Txt>
      <Txt x={518} y={262} muted size={12.5}>
        连加 k 次 = 标量乘 k·P
      </Txt>
    </Figure>
  );
};

// ───────────── 工具：有限域玩具曲线 y² = x³ + 7 (mod 97) ─────────────
const Pm = 97;
const md = (a: number) => ((a % Pm) + Pm) % Pm;
const inv = (a: number) => {
  let r = 1;
  let b = md(a);
  let e = Pm - 2;
  while (e > 0) {
    if (e & 1) r = (r * b) % Pm;
    b = (b * b) % Pm;
    e >>= 1;
  }
  return r;
};
type Pt = [number, number] | null;
const addPt = (p: Pt, q: Pt): Pt => {
  if (!p) return q;
  if (!q) return p;
  const [x1, y1] = p;
  const [x2, y2] = q;
  if (x1 === x2 && md(y1 + y2) === 0) return null;
  const m = x1 === x2 ? md(3 * x1 * x1 * inv(2 * y1)) : md((y2 - y1) * inv(x2 - x1));
  const x3 = md(m * m - x1 - x2);
  return [x3, md(m * (x1 - x3) - y1)];
};
const GEN: Pt = [1, 28];
const ORDER = 79;
// 全部曲线点 + G 的倍点表
const ALL: [number, number][] = [];
for (let x = 0; x < Pm; x++)
  for (let y = 0; y < Pm; y++) if (md(y * y - x * x * x - 7) === 0) ALL.push([x, y]);
const MULT: [number, number][] = [];
{
  let cur: Pt = GEN;
  for (let k = 1; k < ORDER; k++) {
    MULT.push(cur as [number, number]);
    cur = addPt(cur, GEN);
  }
}

export const CurveToyTool = () => {
  const [k, setK] = useState(7);
  const [trail, setTrail] = useState<'last' | 'all'>('all');
  const px = (x: number) => 34 + x * 6;
  const py = (y: number) => 322 - y * 3.2;
  const hops = MULT.slice(0, k);
  const shown = trail === 'all' ? hops : hops.slice(-2);
  const cur = MULT[k - 1];
  const steps = useMemo(
    () => k.toString(2).length - 1 + (k.toString(2).split('1').length - 2),
    [k],
  );
  return (
    <Panel
      title="有限域上的玩具曲线"
      desc="y² = x³ + 7 (mod 97) —— 和比特币 secp256k1 同一个方程，只是数字小得多"
    >
      <Row>
        <Field label="私钥 k（1 ~ 78）">
          <Range value={k} onChange={setK} min={1} max={ORDER - 1} />
        </Field>
        <Field label="轨迹" inline>
          <Seg
            value={trail}
            onChange={setTrail}
            options={[
              { value: 'all', label: '全部跳点' },
              { value: 'last', label: '只看最后一跳' },
            ]}
          />
        </Field>
      </Row>
      <figure className="ck-fig" style={{ margin: 0 }}>
        <svg viewBox="0 0 640 350" role="img">
          <rect className="ck-fill-panel" x={28} y={8} width={594} height={320} rx={6} />
          <Txt x={30} y={344} muted size={12} anchor="start">
            0
          </Txt>
          <Txt x={620} y={344} muted size={12} anchor="end">
            x = 96
          </Txt>
          <G tone="muted">
            {ALL.map(([x, y]) => (
              <circle key={`${x},${y}`} className="ck-fill-s" cx={px(x)} cy={py(y)} r={2.6} />
            ))}
          </G>
          <G tone="data">
            <polyline
              className="ck-stroke"
              points={shown.map(([x, y]) => `${px(x)},${py(y)}`).join(' ')}
              style={{ strokeWidth: 1, opacity: 0.55 }}
            />
            {shown.slice(0, -1).map(([x, y], i) => (
              <circle key={i} className="ck-fill-s" cx={px(x)} cy={py(y)} r={3.2} />
            ))}
          </G>
          <G tone="public">
            <circle className="ck-shape" cx={px(1)} cy={py(28)} r={6} />
          </G>
          <Txt x={px(1) + 10} y={py(28) + 4} tone="public" bold anchor="start">
            G
          </Txt>
          <G tone="secret">
            <circle className="ck-shape" cx={px(cur[0])} cy={py(cur[1])} r={6.5} />
          </G>
          <Txt
            x={px(cur[0]) + (cur[0] > 80 ? -10 : 10)}
            y={py(cur[1]) + (cur[1] > 88 ? 16 : -8)}
            tone="secret"
            bold
            anchor={cur[0] > 80 ? 'end' : 'start'}
          >
            {k}·G
          </Txt>
        </svg>
      </figure>
      <KV
        items={[
          ['基点 G', '(1, 28)，公开'],
          ['公钥 Q = k·G', `(${cur[0]}, ${cur[1]})，公开`],
          ['正向（已知 k）', `倍点-相加法只需 ${Math.max(steps, 0)} 次点运算`],
          ['反向（已知 Q 求 k）', `只能从 G 一跳一跳地试，要 ${k} 次`],
        ]}
      />
      <Note>
        灰点是曲线上全部 78 个点（加上无穷远点共 79 个）。每加一次 G，落点就像随机乱跳 ——
        真实曲线有约 2²⁵⁶ 个点，一跳一跳去试永远试不完。
      </Note>
    </Panel>
  );
};

// ───────────── 图解：ECDSA 签名 ─────────────
export const EcdsaFigure = () => (
  <Figure h={248} caption="ECDSA 签名是一对数 (r, s)；验签只需要公钥 Q = d·G、消息和这对数">
    <Box
      x={20}
      y={20}
      w={176}
      h={46}
      tone="key"
      title="一次性随机数 k"
      sub="每次签名都必须换"
      size={14}
    />
    <Box
      x={20}
      y={92}
      w={176}
      h={46}
      tone="hash"
      title="消息哈希 z"
      sub="z = SHA-256(M)"
      size={14}
    />
    <Box x={20} y={164} w={176} h={46} tone="secret" title="私钥 d" size={14} />

    <Box x={252} y={20} w={206} h={46} tone="plain" title="r = (k·G) 的 x 坐标" size={14} />
    <Box
      x={252}
      y={128}
      w={206}
      h={46}
      tone="plain"
      title={pow('s = k', '−1', '(z + r·d) mod n')}
      size={14}
    />

    <Arrow x1={199} y1={43} x2={249} y2={43} />
    <Arrow x1={199} y1={56} x2={249} y2={136} />
    <Arrow x1={199} y1={115} x2={249} y2={148} />
    <Arrow x1={199} y1={187} x2={249} y2={162} />
    <Arrow x1={355} y1={68} x2={355} y2={125} label="r" dx={12} dy={4} />

    <Box x={514} y={72} w={108} h={52} tone="hash" title="签名 (r, s)" sub="共 64 字节" size={14} />
    <Arrow x1={461} y1={43} x2={520} y2={69} />
    <Arrow x1={461} y1={151} x2={520} y2={127} />

    <Txt x={320} y={234} tone="secret" bold size={13}>
      ⚠ 同一个 k 用两次 → 解个二元一次方程就能算出私钥 d
    </Txt>
  </Figure>
);

// ───────────── 工具：WebCrypto ECDSA P-256 ─────────────
const ES256 = { name: 'ECDSA', hash: 'SHA-256' };

const p256Adapter: SignAdapter<CryptoKeyPair> = {
  title: 'ECDSA P-256 签名与验签',
  desc: 'SHA-256 · 浏览器原生 WebCrypto（即 JWT 里的 ES256）',
  gen: () =>
    crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
      'sign',
      'verify',
    ]) as Promise<CryptoKeyPair>,
  pub: async (k) => short(toHex(await crypto.subtle.exportKey('raw', k.publicKey)), 40, 16),
  pubLabel: '公钥（04 ‖ x ‖ y，65 字节，Hex 已截断）',
  sign: async (k, msg) => new Uint8Array(await crypto.subtle.sign(ES256, k.privateKey, msg)),
  verify: (k, sig, msg) => crypto.subtle.verify(ES256, k.publicKey, sig, msg),
  show: (sig) => [
    ['r', toHex(sig.slice(0, 32))],
    ['s', toHex(sig.slice(32))],
  ],
  note: '浏览器每次签名都使用新的随机数 k：点"再签一次"，r 和 s 全变了，但都能通过验签。',
};

export const EcdsaTool = () => <SignTool a={p256Adapter} />;

// ───────────── 工具：secp256k1 签名（@noble/secp256k1，RFC 6979 确定性 k） ─────────────
type KP = { priv: Uint8Array; pub: Uint8Array };

const k1Adapter: SignAdapter<KP> = {
  title: 'secp256k1 签名与验签',
  desc: 'ECDSA · SHA-256 · RFC 6979 确定性随机数',
  gen: async () => {
    const priv = secp.utils.randomPrivateKey();
    return { priv, pub: secp.getPublicKey(priv, true) };
  },
  pub: (k) => toHex(k.pub),
  pubLabel: '公钥（压缩格式，33 字节）',
  sign: async (k, msg) => secp.sign(await secp.utils.sha256(msg), k.priv, { der: false }),
  verify: async (k, sig, msg) => secp.verify(sig, await secp.utils.sha256(msg), k.pub),
  show: (sig) => [
    ['r', toHex(sig.slice(0, 32))],
    ['s', toHex(sig.slice(32))],
  ],
  note: '这里的 k 由私钥和消息按 RFC 6979 算出：点"再签一次"，签名一模一样 —— 不依赖随机数发生器，也就不会因为 k 重复而泄露私钥。',
};

export const Secp256k1SignTool = () => <SignTool a={k1Adapter} />;
