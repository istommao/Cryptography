import React, { useMemo, useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Dot,
  G,
  Panel,
  Row,
  Field,
  Range,
  Seg,
  Btn,
  Out,
  Cols,
  Col,
  KV,
  Note,
} from '../../kit';

/** 图解：二维格、短基/长基、带噪声的最近向量 */
export const LatticeFigure = () => {
  const O = [66, 56];
  const b1 = [40, 6];
  const b2 = [14, 34];
  const at = (i: number, j: number) => [O[0] + i * b1[0] + j * b2[0], O[1] + i * b1[1] + j * b2[1]];
  const pts: number[][] = [];
  for (let i = -8; i <= 10; i++)
    for (let j = -8; j <= 10; j++) {
      const [x, y] = at(i, j);
      if (x >= 26 && x <= 354 && y >= 22 && y <= 260) pts.push([x, y]);
    }
  const P = at(4, 3);
  const t = [P[0] + 13, P[1] + 12];
  const g1 = at(1, 0);
  const g2 = at(0, 1);
  // 长基：(3,1) 与 (5,2)，行列式为 1，张成同一个格
  const l1 = at(3, 1);
  const l2 = at(5, 2);
  return (
    <Figure
      h={280}
      caption="格 = 基向量的所有整数组合。带噪声的点 t 离哪个格点最近？手握短基很容易，只有长基则极难"
    >
      <G tone="muted">
        <rect className="ck-shape" x={16} y={12} width={348} height={258} rx={10} />
      </G>
      {pts.map(([x, y], i) => (
        <circle key={i} className="ck-fill-muted" cx={x} cy={y} r={3} />
      ))}
      <Arrow x1={O[0]} y1={O[1]} x2={l1[0]} y2={l1[1]} tone="public" />
      <Arrow x1={O[0]} y1={O[1]} x2={l2[0]} y2={l2[1]} tone="public" />
      <Arrow x1={O[0]} y1={O[1]} x2={g1[0]} y2={g1[1]} tone="secret" />
      <Arrow x1={O[0]} y1={O[1]} x2={g2[0]} y2={g2[1]} tone="secret" />
      <Arrow x1={t[0]} y1={t[1]} x2={P[0]} y2={P[1]} head={false} dashed tone="cipher" />
      <Dot x={P[0]} y={P[1]} r={5} tone="data" />
      <Dot x={t[0]} y={t[1]} r={4.5} tone="cipher" />
      <Txt x={P[0] - 10} y={P[1] + 5} anchor="end" tone="data" bold>
        P
      </Txt>
      <Txt x={t[0] + 9} y={t[1] + 2} anchor="start" tone="cipher" bold>
        t
      </Txt>

      <Box
        x={384}
        y={14}
        w={236}
        h={54}
        tone="secret"
        title="短基 = 私钥"
        sub="轻松找到最近的格点"
      />
      <Box
        x={384}
        y={80}
        w={236}
        h={54}
        tone="public"
        title="长而斜的基 = 公钥"
        sub="同一个格，却很难用"
      />
      <Box
        x={384}
        y={146}
        w={236}
        h={54}
        tone="cipher"
        title="t = 格点 P + 小噪声"
        sub="公开的「带噪声的点」"
      />
      <Box
        x={384}
        y={212}
        w={236}
        h={56}
        tone="key"
        title="难题：由 t 找回 P"
        sub="数百维时没有已知的高效算法"
      />
    </Figure>
  );
};

// ───────────── 玩具 LWE（Regev 加密 1 比特）─────────────
const N = 4;
const M = 8;
const Q = 97;
const HALF = Math.floor(Q / 2); // 48

const rnd = (n: number) => {
  const b = new Uint32Array(1);
  crypto.getRandomValues(b);
  return b[0] % n;
};
const mod = (a: number) => ((a % Q) + Q) % Q;
/** 映射到 (−q/2, q/2] */
const centered = (a: number) => {
  const r = mod(a);
  return r > Q / 2 ? r - Q : r;
};
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

type Key = { s: number[]; A: number[][]; e: number[]; b: number[] };

const keygen = (B: number): Key => {
  const s = Array.from({ length: N }, () => rnd(Q));
  const A = Array.from({ length: M }, () => Array.from({ length: N }, () => rnd(Q)));
  const e = Array.from({ length: M }, () => rnd(2 * B + 1) - B);
  const b = A.map((row, i) => mod(dot(row, s) + e[i]));
  return { s, A, e, b };
};

const encrypt = (k: Key, bit: number) => {
  let r = Array.from({ length: M }, () => rnd(2));
  if (!r.some(Boolean)) r[rnd(M)] = 1;
  const u = Array.from({ length: N }, (_, j) =>
    mod(r.reduce((acc, ri, i) => acc + ri * k.A[i][j], 0)),
  );
  const v = mod(dot(r, k.b) + bit * HALF);
  return { r, u, v };
};

const decrypt = (k: Key, u: number[], v: number) => {
  const d = mod(v - dot(u, k.s));
  return { d, bit: Math.abs(centered(d)) > Q / 4 ? 1 : 0 };
};

const pad = (n: number) => String(n).padStart(2, ' ');
const vec = (a: number[]) => `(${a.map(pad).join(', ')})`;

export const LweTool = () => {
  const [B, setB] = useState(2);
  const [bit, setBit] = useState<0 | 1>(1);
  const [kn, setKn] = useState(0);
  const [en, setEn] = useState(0);

  const key = useMemo(() => keygen(B), [B, kn]);
  const ct = useMemo(() => encrypt(key, bit), [key, bit, en]);
  const dec = decrypt(key, ct.u, ct.v);
  const noise = dot(ct.r, key.e);
  const ok = dec.bit === bit;

  const stat = useMemo(() => {
    let bad = 0;
    for (let i = 0; i < 200; i++) {
      const m = rnd(2);
      const c = encrypt(key, m);
      if (decrypt(key, c.u, c.v).bit !== m) bad++;
    }
    return bad;
  }, [key]);

  return (
    <Panel title="玩具 LWE 加密（Regev 方案）" desc={`n = ${N}，q = ${Q}，一次只加密 1 个比特`}>
      <Row>
        <Field label="噪声幅度 B" hint="每个 eᵢ 取自 [−B, B]">
          <Range value={B} onChange={setB} min={0} max={16} />
        </Field>
        <Field label="明文比特 μ" inline>
          <Seg value={bit} onChange={setBit} options={[0, 1]} />
        </Field>
        <Btn onClick={() => setKn(kn + 1)}>换一把密钥</Btn>
        <Btn ghost onClick={() => setEn(en + 1)}>
          重新加密
        </Btn>
      </Row>
      <Cols min={250}>
        <Col title="🔑 密钥生成" tone="secret">
          <KV items={[['私钥 s', vec(key.s)]]} />
          <div
            className="ck-mono"
            style={{ whiteSpace: 'pre', fontSize: 13, lineHeight: 1.6, overflowX: 'auto' }}
          >
            {'     A         e   b\n' +
              key.A.map(
                (row, i) =>
                  `${row.map(pad).join(' ')}  ${String(key.e[i]).padStart(3, ' ')}  ${pad(
                    key.b[i],
                  )}`,
              ).join('\n')}
          </div>
          <Note>每一行：A·s + e ≡ b (mod q)。A、b 公开；s、e 保密。</Note>
        </Col>
        <Col title="✉️ 加密 → 🔓 解密" tone="cipher">
          <KV
            items={[
              ['挑行 r', ct.r.join(' ')],
              ['u = rᵀA', vec(ct.u)],
              ['v', `${ct.v}  = rᵀb + μ·${HALF}`],
              ['v − u·s', `${dec.d}  ≡ 噪声 ${noise} + μ·${HALF}`],
              ['解出 μ', `${dec.bit}  ${ok ? '✓' : '✗'}`],
            ]}
          />
          <Note>解密结果靠近 0 → 比特 0；靠近 q/2 = {HALF} → 比特 1。</Note>
        </Col>
      </Cols>
      <Out
        copy={false}
        mono={false}
        tone={ok ? 'public' : 'secret'}
        value={
          ok
            ? `解密正确：累计噪声 |r·e| = ${Math.abs(noise)}，没有超过 q/4 ≈ ${Math.floor(Q / 4)}。`
            : `解密出错：累计噪声 r·e = ${noise}，超过了 q/4 ≈ ${Math.floor(
                Q / 4,
              )}，0 和 1 分不清了。`
        }
      />
      <Note>
        用这把密钥随机加密 200 次：出错 <b>{stat}</b> 次。
        {B === 0
          ? ' B = 0 时 b = A·s 只是线性方程组，高斯消元立刻解出 s —— 噪声才是安全的来源。'
          : ' 噪声太小不安全，太大解不开：真实方案要精心挑选参数。'}
      </Note>
    </Panel>
  );
};
