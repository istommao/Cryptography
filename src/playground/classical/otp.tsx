import React, { useMemo, useState } from 'react';
import {
  Figure,
  Box,
  Txt,
  G,
  Panel,
  Field,
  TextIn,
  Btn,
  Out,
  Note,
  Row,
  KV,
  Tag,
  utf8,
  toHex,
  randomBytes,
} from '../../kit';

const bits = (n: number) => n.toString(2).padStart(8, '0').split('');
const xor = (a: Uint8Array, b: Uint8Array) => {
  const n = Math.min(a.length, b.length);
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = a[i] ^ b[i];
  return out;
};
/** 字节 → 可读文本：不可打印字符显示为 · */
const printable = (b: Uint8Array) =>
  Array.from(b, (x) => (x >= 32 && x < 127 ? String.fromCharCode(x) : '·')).join('');

/** 图解：逐位 XOR */
export const XorFigure = () => {
  const m = 0x48; // 'H'
  const k = 0xb5;
  const rows: [number, 'data' | 'key' | 'cipher', string][] = [
    [m, 'data', "明文 'H'"],
    [k, 'key', '随机密钥'],
    [m ^ k, 'cipher', '密文'],
  ];
  const ys = [22, 68, 126];
  const x0 = 166;
  const cell = 40;
  return (
    <Figure
      h={176}
      caption="XOR（异或）：两位相同得 0，不同得 1。密文再和同一把密钥 XOR 一次，就变回明文"
    >
      {rows.map(([v, tone, label], r) => (
        <React.Fragment key={r}>
          {bits(v).map((b, i) => (
            <Box
              key={i}
              x={x0 + i * cell}
              y={ys[r]}
              w={cell - 6}
              h={32}
              r={6}
              tone={tone}
              title={b}
              mono
            />
          ))}
          <Txt x={x0 + 8 * cell + 8} y={ys[r] + 21} anchor="start" tone={tone} bold>
            {label}
          </Txt>
        </React.Fragment>
      ))}
      <Txt x={x0 - 22} y={ys[1] + 23} size={20} bold>
        ⊕
      </Txt>
      <G tone="plain">
        <line className="ck-stroke" x1={x0 - 40} y1={113} x2={x0 + 8 * cell - 2} y2={113} />
      </G>
    </Figure>
  );
};

/** 工具：一次性密码本 + 密钥重用演示 */
export const OtpTool = () => {
  const [msg, setMsg] = useState('HELLO');
  const [salt, setSalt] = useState(0);
  const m = useMemo(() => utf8(msg), [msg]);
  // 密钥必须和明文一样长：长度变化或点击按钮时重新生成
  const key = useMemo(() => randomBytes(m.length), [m.length, salt]);
  const c = xor(m, key);

  const [m1s, setM1] = useState('ATTACK AT DAWN');
  const [m2s, setM2] = useState('RETREAT AT TEN');
  const m1 = utf8(m1s);
  const m2 = utf8(m2s);
  const n = Math.min(m1.length, m2.length);
  const reused = useMemo(
    () => randomBytes(Math.max(m1.length, m2.length, 1)),
    [m1.length, m2.length],
  );
  const c1 = xor(m1, reused);
  const c2 = xor(m2, reused);
  const cc = xor(c1.slice(0, n), c2.slice(0, n));
  const mm = xor(m1.slice(0, n), m2.slice(0, n));
  return (
    <Panel title="一次性密码本" desc="密钥与明文等长、完全随机、只用一次">
      <Row>
        <Field label="明文">
          <TextIn value={msg} onChange={setMsg} mono />
        </Field>
        <Btn ghost onClick={() => setSalt((s) => s + 1)}>
          🎲 换一把密钥
        </Btn>
      </Row>
      <Field label="随机密钥（hex）" hint={`${key.length} 字节，和明文一样长`}>
        <Out value={toHex(key)} tone="key" />
      </Field>
      <Field label="密文 = 明文 ⊕ 密钥（hex）">
        <Out value={toHex(c)} tone="cipher" />
      </Field>
      <Field label="解密 = 密文 ⊕ 密钥">
        <Out value={printable(xor(c, key))} tone="data" copy={false} />
      </Field>
      <Note>
        每换一把密钥，密文就完全不同；任何一段等长的明文都"可能"对应这段密文 —— 所以无从破解。
      </Note>

      <Field label={<Tag tone="secret">反面教材：同一把密钥用两次</Tag>} />
      <Row>
        <Field label="消息 1">
          <TextIn value={m1s} onChange={setM1} mono />
        </Field>
        <Field label="消息 2">
          <TextIn value={m2s} onChange={setM2} mono />
        </Field>
      </Row>
      <KV
        items={[
          ['密文 c1', toHex(c1)],
          ['密文 c2', toHex(c2)],
          ['c1 ⊕ c2', toHex(cc)],
          ['m1 ⊕ m2', `${toHex(mm)}  ${toHex(cc) === toHex(mm) ? '← 完全相同，密钥被消掉了' : ''}`],
          ['猜到消息 1 →', `c1 ⊕ c2 ⊕ m1 = "${printable(xor(cc, m1.slice(0, n)))}"`],
        ]}
      />
      <Note>窃听者只要拿到两段密文，再猜中其中一条消息（哪怕一部分），另一条就直接现形。</Note>
    </Panel>
  );
};
