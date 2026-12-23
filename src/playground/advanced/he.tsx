import React, { useMemo, useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Actor,
  Panel,
  Row,
  Field,
  NumIn,
  Btn,
  Out,
  Cols,
  Col,
  KV,
  Note,
  Tag,
} from '../../kit';

// ───────────── 图解：把密文交给云端计算 ─────────────

export const HeFigure = () => (
  <Figure
    h={236}
    caption="同态加密：云端直接在密文上计算，全程接触不到明文；结果只有持有私钥的你能解开"
  >
    <Actor x={70} y={64} emoji="🧑" name="你（持有私钥）" tone="data" />
    <Box x={420} y={20} w={200} h={130} tone="plain" dashed />
    <Txt x={520} y={44} bold>
      ☁️ 云端（只有公钥）
    </Txt>
    <Box
      x={436}
      y={58}
      w={168}
      h={46}
      tone="cipher"
      title="Enc(5) ⊕ Enc(3)"
      sub="直接对密文做运算"
      size={14}
      mono
    />
    <Txt x={520} y={130} size={12.5} muted>
      🙈 看不到 5、3 和 8
    </Txt>

    <Arrow x1={118} y1={56} x2={414} y2={56} tone="cipher" label="① 上传密文 Enc(5)、Enc(3)" />
    <Arrow x1={414} y1={112} x2={118} y2={112} tone="cipher" label="② 返回密文 Enc(8)" />

    <Arrow x1={70} y1={124} x2={70} y2={172} tone="data" />
    <Box x={20} y={176} w={220} h={44} tone="data" title="③ 用私钥解密 → 8" sub="5 + 3 的结果" />
    <Box x={420} y={176} w={200} h={44} tone="muted" title="明文从未离开你" size={13.5} />
  </Figure>
);

// ───────────── 工具：Paillier 玩具（加法同态）─────────────

const B = (v: number | string) => BigInt(v);
const ZERO = B(0);
const ONE = B(1);

export const modpow = (b: bigint, e: bigint, m: bigint) => {
  let r = ONE;
  b = b % m;
  while (e > ZERO) {
    if ((e & ONE) === ONE) r = (r * b) % m;
    b = (b * b) % m;
    e = e >> ONE;
  }
  return r;
};

const gcd = (a: bigint, b: bigint): bigint => (b === ZERO ? a : gcd(b, a % b));

export const modinv = (a: bigint, m: bigint) => {
  let [r0, r1] = [a % m, m];
  let [s0, s1] = [ONE, ZERO];
  while (r1 !== ZERO) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
  }
  if (r0 !== ONE) throw new Error('不可逆');
  return ((s0 % m) + m) % m;
};

// 玩具参数：真实场景 n 至少 2048 位
const PP = B(293);
const QQ = B(433);
export const N = PP * QQ; // 126869
export const N2 = N * N;
const LAMBDA = ((PP - ONE) * (QQ - ONE)) / gcd(PP - ONE, QQ - ONE); // lcm(p−1, q−1)
const MU = modinv(LAMBDA, N); // 取 g = n + 1 时，μ = λ⁻¹ mod n

/** Enc(m; r) = (1 + m·n) · rⁿ mod n² */
export const enc = (m: bigint, r: bigint) => (((ONE + m * N) % N2) * modpow(r, N, N2)) % N2;
/** Dec(c) = L(c^λ mod n²) · μ mod n，其中 L(u) = (u − 1) / n */
export const dec = (c: bigint) => (((modpow(c, LAMBDA, N2) - ONE) / N) * MU) % N;

const randR = () => {
  const a = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(a);
    const r = B(a[0]) % N;
    if (r > ONE && gcd(r, N) === ONE) return r;
  }
};

export const PaillierTool = () => {
  const [a, setA] = useState(15);
  const [b, setB] = useState(27);
  const [k, setK] = useState(3);
  const [seed, setSeed] = useState(0);

  const rs = useMemo(() => [randR(), randR()], [seed]);
  const v = useMemo(() => {
    const ea = enc(B(Math.round(a)), rs[0]);
    const eb = enc(B(Math.round(b)), rs[1]);
    const sum = (ea * eb) % N2;
    const mul = modpow(ea, B(Math.round(k)), N2);
    return { ea, eb, sum, mul, dSum: dec(sum), dMul: dec(mul) };
  }, [a, b, k, rs]);

  const okSum = v.dSum === B(Math.round(a) + Math.round(b));
  const okMul = v.dMul === B(Math.round(a) * Math.round(k));

  return (
    <Panel title="Paillier 加法同态" desc="密文相乘 ⇒ 明文相加（玩具参数，仅演示）">
      <KV
        items={[['公钥 n', `${N.toString()}（= 293 × 433；真实场景 n 至少 2048 位）`]]}
        mono={false}
      />
      <Cols>
        <Col title="🧑 你：加密后上传" tone="data">
          <Row>
            <Field label="a" basis={90}>
              <NumIn value={a} onChange={setA} min={0} max={10000} />
            </Field>
            <Field label="b" basis={90}>
              <NumIn value={b} onChange={setB} min={0} max={10000} />
            </Field>
          </Row>
          <Field label="Enc(a)">
            <Out value={v.ea.toString()} tone="cipher" />
          </Field>
          <Field label="Enc(b)">
            <Out value={v.eb.toString()} tone="cipher" />
          </Field>
          <Row>
            <Btn ghost onClick={() => setSeed((s) => s + 1)}>
              换一组随机数
            </Btn>
          </Row>
        </Col>
        <Col title="☁️ 云端：只碰密文" tone="cipher">
          <Field label="Enc(a) × Enc(b) mod n²">
            <Out value={v.sum.toString()} tone="cipher" />
          </Field>
          <Row>
            <Field label="倍数 k">
              <NumIn value={k} onChange={setK} min={1} max={10} />
            </Field>
          </Row>
          <Field label="Enc(a)ᵏ mod n²">
            <Out value={v.mul.toString()} tone="cipher" />
          </Field>
        </Col>
      </Cols>
      <Col title="🧑 你：用私钥解密云端的结果" tone="public">
        <KV
          items={[
            ['解密“密文相乘”', `${v.dSum.toString()}  =  a + b`],
            ['解密“密文 k 次方”', `${v.dMul.toString()}  =  k × a`],
          ]}
        />
        <div>
          {okSum && okMul ? (
            <Tag tone="public">✅ 云端没见过 a、b，却算对了 a + b 和 k × a</Tag>
          ) : (
            <Tag tone="secret">❌ 结果不符（超出明文范围）</Tag>
          )}
        </div>
      </Col>
      <Note>同一个数每次加密的密文都不同（点“换一组随机数”），解密结果不变 —— 这叫概率加密。</Note>
    </Panel>
  );
};
