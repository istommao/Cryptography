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
  Cols,
  Col,
  KV,
  Note,
  Err,
} from '../../kit';
import { modpow, isPrime, pow } from './common';

/** 图解：DH 密钥交换（颜料混合类比 + 公式） */
export const DhFigure = () => (
  <Figure h={322} caption="像混颜料：把颜色混在一起很容易，想从混合色里分离出原色却几乎不可能">
    <Actor x={110} y={30} r={18} emoji="👩" name="Alice" />
    <Actor x={530} y={30} r={18} emoji="👨" name="Bob" />
    <Box
      x={235}
      y={10}
      w={170}
      h={46}
      tone="plain"
      title="公开参数 g、p"
      sub="公共底色，谁都知道"
      size={14}
    />

    <Box
      x={40}
      y={84}
      w={140}
      h={44}
      tone="secret"
      title="秘密数 a"
      sub="自己的秘密颜色"
      size={14}
    />
    <Box
      x={460}
      y={84}
      w={140}
      h={44}
      tone="secret"
      title="秘密数 b"
      sub="自己的秘密颜色"
      size={14}
    />
    <Arrow x1={110} y1={130} x2={110} y2={160} />
    <Arrow x1={530} y1={130} x2={530} y2={160} />

    <Box
      x={40}
      y={162}
      w={140}
      h={44}
      tone="public"
      title={pow('A = g', 'a', ' mod p')}
      sub="混合色，可公开"
      size={14}
    />
    <Box
      x={460}
      y={162}
      w={140}
      h={44}
      tone="public"
      title={pow('B = g', 'b', ' mod p')}
      sub="混合色，可公开"
      size={14}
    />

    <Actor x={320} y={112} r={18} emoji="🕵️" name="Eve 窃听" tone="muted" />

    <Arrow x1={184} y1={190} x2={456} y2={262} tone="public" />
    <Arrow x1={456} y1={190} x2={184} y2={262} tone="public" />
    <Txt x={204} y={184} tone="public" bold size={13}>
      A
    </Txt>
    <Txt x={436} y={184} tone="public" bold size={13}>
      B
    </Txt>
    <Arrow x1={110} y1={208} x2={110} y2={246} />
    <Arrow x1={530} y1={208} x2={530} y2={246} />

    <Box
      x={30}
      y={248}
      w={150}
      h={46}
      tone="key"
      title={pow('s = B', 'a', ' mod p')}
      sub="共享密钥"
      size={14}
    />
    <Box
      x={460}
      y={248}
      w={150}
      h={46}
      tone="key"
      title={pow('s = A', 'b', ' mod p')}
      sub="共享密钥"
      size={14}
    />
    <Txt x={320} y={286} muted size={12.5}>
      Eve 看到 g、p、A、B
    </Txt>
    <Txt x={320} y={304} muted size={12.5}>
      却算不出 s
    </Txt>
  </Figure>
);

/** 工具：小数字 DH */
export const DhTool = () => {
  const [p, setP] = useState(23);
  const [g, setG] = useState(5);
  const [a, setA] = useState(6);
  const [b, setB] = useState(15);

  const r = useMemo(() => {
    if (!isPrime(p)) return { err: `p = ${p} 不是素数，请换一个（如 23、97、7919）` };
    if (g < 2 || g >= p) return { err: 'g 需要满足 2 ≤ g < p' };
    if (a < 1 || a >= p - 1 || b < 1 || b >= p - 1)
      return { err: 'a、b 需要满足 1 ≤ a, b < p − 1' };
    const P = BigInt(p);
    const A = modpow(BigInt(g), BigInt(a), P);
    const B = modpow(BigInt(g), BigInt(b), P);
    const sA = modpow(B, BigInt(a), P);
    const sB = modpow(A, BigInt(b), P);
    // Eve：从 1 开始逐个试 x，直到 g^x = A
    let tries = 0;
    let cur = BigInt(1);
    const G = BigInt(g);
    for (let x = 1; x < p; x++) {
      cur = (cur * G) % P;
      tries = x;
      if (cur === A) break;
    }
    return { A: String(A), B: String(B), sA: String(sA), sB: String(sB), tries };
  }, [p, g, a, b]);

  return (
    <Panel title="小数字 Diffie-Hellman" desc="改改数字，看两边怎样各自算出同一个密钥">
      <Row>
        <Field label="素数 p（公开）">
          <NumIn value={p} onChange={setP} min={5} max={99991} />
        </Field>
        <Field label="底数 g（公开）">
          <NumIn value={g} onChange={setG} min={2} max={99990} />
        </Field>
        <Field label="Alice 的秘密 a">
          <NumIn value={a} onChange={setA} min={1} max={99989} />
        </Field>
        <Field label="Bob 的秘密 b">
          <NumIn value={b} onChange={setB} min={1} max={99989} />
        </Field>
      </Row>
      {'err' in r ? (
        <Err>{r.err}</Err>
      ) : (
        <Cols min={170}>
          <Col title="👩 Alice" tone="secret">
            <KV
              items={[
                ['发出 A', `${g}^${a} mod ${p} = ${r.A}`],
                ['收到 B', r.B],
                ['密钥 s', `${r.B}^${a} mod ${p} = ${r.sA}`],
              ]}
            />
          </Col>
          <Col title="👨 Bob" tone="secret">
            <KV
              items={[
                ['发出 B', `${g}^${b} mod ${p} = ${r.B}`],
                ['收到 A', r.A],
                ['密钥 s', `${r.A}^${b} mod ${p} = ${r.sB}`],
              ]}
            />
          </Col>
          <Col title="🕵️ Eve" tone="muted">
            <KV
              items={[
                ['看到', `p=${p}, g=${g}, A=${r.A}, B=${r.B}`],
                ['想求', 'a（离散对数）'],
                ['暴力试', `${r.tries} 次就试出来了`],
              ]}
            />
          </Col>
        </Cols>
      )}
      <Note>
        数字这么小，Eve 当然能试出来。真实系统里 p 是 2048
        位以上的大素数（或改用椭圆曲线），穷举需要的时间远超宇宙年龄。
      </Note>
    </Panel>
  );
};
