import React, { useMemo, useState } from 'react';
import {
  Figure,
  Arrow,
  Txt,
  Dot,
  G,
  Panel,
  Row,
  Field,
  TextIn,
  Range,
  Btn,
  Out,
  Note,
  Tag,
  utf8,
  toHex,
} from '../../kit';

// ───────────── GF(2^8) 运算（AES 多项式 0x11b，生成元 3）─────────────

const EXP = new Uint8Array(510);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x = ((x << 1) ^ (x & 0x80 ? 0x11b : 0) ^ x) & 0xff; // x *= 3
  }
  for (let i = 255; i < 510; i++) EXP[i] = EXP[i - 255];
})();

export const gfMul = (a: number, b: number) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
export const gfDiv = (a: number, b: number) => {
  if (!b) throw new Error('除以 0');
  return a ? EXP[LOG[a] + 255 - LOG[b]] : 0;
};

export type Share = { x: number; y: Uint8Array };

/** 把 secret 拆成 n 份，任意 t 份可恢复。每个字节一条 t−1 次随机多项式，f(0) = 该字节 */
export function split(secret: Uint8Array, n: number, t: number): Share[] {
  const shares: Share[] = Array.from({ length: n }, (_, i) => ({
    x: i + 1,
    y: new Uint8Array(secret.length),
  }));
  const coef = new Uint8Array(t);
  for (let k = 0; k < secret.length; k++) {
    crypto.getRandomValues(coef);
    coef[0] = secret[k];
    for (const s of shares) {
      // 霍纳法求 f(x)
      let v = 0;
      for (let d = t - 1; d >= 0; d--) v = gfMul(v, s.x) ^ coef[d];
      s.y[k] = v;
    }
  }
  return shares;
}

/** 拉格朗日插值求 f(0) */
export function combine(shares: Share[]): Uint8Array {
  const len = shares.length ? shares[0].y.length : 0;
  const out = new Uint8Array(len);
  // 基函数在 0 处的值：Π_{j≠i} x_j / (x_i ⊕ x_j)
  const basis = shares.map((si, i) => {
    let num = 1;
    let den = 1;
    shares.forEach((sj, j) => {
      if (i === j) return;
      num = gfMul(num, sj.x);
      den = gfMul(den, si.x ^ sj.x);
    });
    return gfDiv(num, den);
  });
  for (let k = 0; k < len; k++) {
    let v = 0;
    shares.forEach((s, i) => {
      v ^= gfMul(s.y[k], basis[i]);
    });
    out[k] = v;
  }
  return out;
}

// ───────────── 图解：多项式过点 ─────────────

const X = (x: number) => 80 + 92 * x;
const Y = (v: number) => 250 - 24 * v;
const curve = (f: (x: number) => number, from: number, to: number) => {
  const pts: string[] = [];
  for (let x = from; x <= to + 1e-9; x += 0.05) {
    const v = f(x);
    if (v < -0.05 || v > 9.6) continue;
    pts.push(`${X(x).toFixed(1)},${Y(v).toFixed(1)}`);
  }
  return 'M' + pts.join(' L');
};
const f = (x: number) => 6 - 2.2 * x + 0.5 * x * x;
const g1 = (x: number) => 9 - 6.7 * x + 2 * x * x;
const g2 = (x: number) => 3 + 2.3 * x - x * x;

export const ShamirFigure = () => (
  <Figure
    h={284}
    caption="门限 t = 3：秘密是抛物线与 y 轴的交点。任意 3 个点确定这条线；只有 2 个点时，交点可以是任何值"
  >
    <Arrow x1={80} y1={250} x2={612} y2={250} />
    <Arrow x1={80} y1={250} x2={80} y2={18} />
    <Txt x={624} y={254} size={12} muted>
      x
    </Txt>
    <Txt x={80} y={268} size={12} muted>
      0
    </Txt>
    {[1, 2, 3, 4, 5].map((i) => (
      <React.Fragment key={i}>
        <line className="ck-stroke-line" x1={X(i)} y1={250} x2={X(i)} y2={255} strokeWidth={1.4} />
        <Txt x={X(i)} y={268} size={12} muted>
          {i}
        </Txt>
      </React.Fragment>
    ))}

    <G dashed>
      <path className="ck-stroke ck-stroke-line" d={curve(g1, 0, 3.4)} />
      <path className="ck-stroke ck-stroke-line" d={curve(g2, 0, 3.3)} />
    </G>
    <G tone="data">
      <path className="ck-stroke" d={curve(f, 0, 5.4)} style={{ strokeWidth: 2.4 }} />
    </G>

    <Dot x={80} y={Y(9)} r={6} tone="muted" />
    <Dot x={80} y={Y(3)} r={6} tone="muted" />
    <Txt x={64} y={Y(9) + 5} muted bold>
      ?
    </Txt>
    <Txt x={64} y={Y(3) + 5} muted bold>
      ?
    </Txt>

    <Dot x={80} y={Y(6)} r={9} tone="secret" />
    <Txt x={64} y={Y(6) - 1} anchor="end" tone="secret" bold>
      秘密 S
    </Txt>
    <Txt x={64} y={Y(6) + 15} anchor="end" tone="secret" size={12}>
      = f(0)
    </Txt>

    {[1, 2, 3, 4, 5].map((i) => (
      <Dot key={i} x={X(i)} y={Y(f(i))} r={11} tone="public" title={i} size={12} />
    ))}

    <Txt x={150} y={34} anchor="start" tone="data" bold>
      3 份 → 唯一确定这条抛物线
    </Txt>
    <Txt x={150} y={56} anchor="start" muted>
      只有 2 份 → 无数条曲线都说得通
    </Txt>
    <Txt x={470} y={214} muted size={12.5}>
      圆点 1~5：分给 5 个人的份额
    </Txt>
  </Figure>
);

// ───────────── 工具 ─────────────

const hx = (n: number) => n.toString(16).padStart(2, '0');

export const ShamirTool = () => {
  const [secret, setSecret] = useState('芝麻开门 open sesame');
  const [n, setN] = useState(5);
  const [t, setT] = useState(3);
  const [seed, setSeed] = useState(0);
  const [sel, setSel] = useState<number[]>([1, 2, 3]);

  const bytes = useMemo(() => utf8(secret), [secret]);
  const shares = useMemo(() => split(bytes, n, t), [bytes, n, t, seed]);

  const changeN = (v: number) => {
    const nt = Math.min(t, v);
    setN(v);
    setT(nt);
    setSel(Array.from({ length: nt }, (_, i) => i + 1));
  };
  const changeT = (v: number) => {
    setT(v);
    setSel(Array.from({ length: v }, (_, i) => i + 1));
  };
  const toggle = (x: number) =>
    setSel((s) => (s.includes(x) ? s.filter((v) => v !== x) : [...s, x].sort((a, b) => a - b)));

  const chosen = shares.filter((s) => sel.includes(s.x));
  const k = chosen.length;
  const rec = useMemo(() => (k ? combine(chosen) : new Uint8Array(0)), [shares, sel.join(',')]);
  const ok = k > 0 && toHex(rec) === toHex(bytes);
  const recText = k ? new TextDecoder().decode(rec) : '';

  return (
    <Panel title="Shamir 秘密分享" desc="在 GF(256) 上逐字节拆分；勾选若干份尝试恢复">
      <Field label="秘密">
        <TextIn value={secret} onChange={setSecret} />
      </Field>
      <Row>
        <Field label="总份数 n">
          <Range value={n} onChange={changeN} min={2} max={8} />
        </Field>
        <Field label="门限 t（至少几份才能恢复）">
          <Range value={t} onChange={changeT} min={2} max={n} />
        </Field>
        <Btn ghost onClick={() => setSeed((v) => v + 1)}>
          重新拆分
        </Btn>
      </Row>

      <div className="ck-field">
        <span className="ck-field-label">
          <span>{n} 份份额（格式：编号-数据）</span>
          <small>勾选要拿来恢复的份额</small>
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {shares.map((s) => {
            const on = sel.includes(s.x);
            return (
              <label
                key={s.x}
                className="ck-mono"
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  padding: '6px 10px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 13,
                  lineHeight: 1.6,
                  wordBreak: 'break-all',
                  border: `1px solid ${on ? 'var(--ck-public-s)' : 'var(--ck-border)'}`,
                  background: on ? 'var(--ck-public-f)' : 'var(--ck-panel)',
                  color: on ? 'var(--ck-public-c)' : 'var(--ck-muted)',
                }}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(s.x)}
                  style={{ marginTop: 4, accentColor: 'var(--ck-primary)' }}
                />
                <span>
                  {hx(s.x)}-{toHex(s.y)}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      <Field label={`用选中的 ${k} 份恢复`}>
        <Out
          value={k ? recText : ''}
          placeholder="先勾选份额"
          tone={ok ? 'public' : k ? 'secret' : undefined}
          mono={false}
        />
      </Field>
      <div>
        {!k ? (
          <Tag>还没选份额</Tag>
        ) : ok ? (
          <Tag tone="public">
            ✅ 有 {k} 份 ≥ 门限 {t}：秘密完整恢复
          </Tag>
        ) : (
          <Tag tone="secret">
            ❌ 只有 {k} 份 &lt; 门限 {t}：算出来的只是乱码，对秘密一无所知
          </Tag>
        )}
      </div>
      <Note>
        每份和秘密一样长；份额本身看起来就是随机数。点“重新拆分”会换一组全新的份额，秘密不变。
      </Note>
    </Panel>
  );
};
