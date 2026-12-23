import React, { useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  G,
  Panel,
  Row,
  Field,
  TextIn,
  Seg,
  Out,
  Note,
  Err,
  KV,
} from '../../kit';
import { indexOfCoincidence, vigenere } from './algo';

/** 图解：密钥循环铺在明文下方，每一列是一次不同位移的凯撒 */
export const VigenereFigure = () => {
  const plain = 'ATTACKATDAWN';
  const key = 'LEMON';
  const cipher = vigenere(plain, key);
  const cell = 43;
  const x0 = 96;
  return (
    <Figure h={222} caption="维吉尼亚密码：密钥 LEMON 循环使用，每一列都是一次位移不同的凯撒加密">
      <Txt x={x0 - 12} y={45} anchor="end" bold>
        明文
      </Txt>
      <Txt x={x0 - 12} y={95} anchor="end" bold>
        密钥
      </Txt>
      <Txt x={x0 - 12} y={165} anchor="end" bold>
        密文
      </Txt>
      {plain.split('').map((ch, i) => {
        const k = key[i % key.length];
        const x = x0 + i * cell;
        return (
          <React.Fragment key={i}>
            <Box x={x} y={26} w={cell - 6} h={30} r={6} tone="data" title={ch} mono />
            <Box
              x={x}
              y={68}
              w={cell - 6}
              h={42}
              r={6}
              tone="key"
              title={k}
              sub={`+${k.charCodeAt(0) - 65}`}
              mono
            />
            <Arrow
              x1={x + (cell - 6) / 2}
              y1={113}
              x2={x + (cell - 6) / 2}
              y2={143}
              tone="cipher"
            />
            <Box x={x} y={146} w={cell - 6} h={30} r={6} tone="cipher" title={cipher[i]} mono />
          </React.Fragment>
        );
      })}
      <G tone="key">
        {[5, 10].map((c) => (
          <line
            key={c}
            className="ck-stroke"
            strokeDasharray="4 4"
            x1={x0 + c * cell - 3}
            y1={20}
            x2={x0 + c * cell - 3}
            y2={184}
          />
        ))}
      </G>
      <Txt x={x0 + 2.5 * cell - 3} y={206} muted size={12.5}>
        密钥第 1 遍
      </Txt>
      <Txt x={x0 + 7.5 * cell - 3} y={206} muted size={12.5}>
        第 2 遍
      </Txt>
      <Txt x={x0 + 11 * cell - 3} y={206} muted size={12.5}>
        第 3 遍…
      </Txt>
    </Figure>
  );
};

const letters = (s: string) => s.toUpperCase().replace(/[^A-Z]/g, '');

/** 工具：加解密 + 对齐视图 + 重合指数 */
export const VigenereTool = () => {
  const [text, setText] = useState(
    'Attack at dawn. The enemy knows the system, so keep the key secret and change it often.',
  );
  const [key, setKey] = useState('LEMON');
  const [mode, setMode] = useState<'enc' | 'dec'>('enc');
  const k = letters(key);
  const out = k ? vigenere(text, k, mode === 'dec') : '';
  const plain = mode === 'enc' ? text : out;
  const cipher = mode === 'enc' ? out : text;
  const n = 36;
  const p = letters(plain).slice(0, n);
  const aligned = k
    ? [
        `明文  ${p}`,
        `密钥  ${Array.from(p, (_, i) => k[i % k.length]).join('')}`,
        `密文  ${letters(cipher).slice(0, n)}`,
      ].join('\n')
    : '';
  return (
    <Panel title="维吉尼亚密码" desc="同一个字母，在不同位置会变成不同的密文">
      <Row>
        <Field label="模式" inline>
          <Seg
            value={mode}
            onChange={setMode}
            options={[
              { value: 'enc', label: '加密' },
              { value: 'dec', label: '解密' },
            ]}
          />
        </Field>
        <Field label="密钥（一个单词）">
          <TextIn value={key} onChange={setKey} mono />
        </Field>
      </Row>
      {!k && <Err>密钥至少要有一个英文字母</Err>}
      <Field label={mode === 'enc' ? '明文' : '密文'}>
        <TextIn value={text} onChange={setText} rows={2} mono />
      </Field>
      <Field label={mode === 'enc' ? '密文' : '明文'}>
        <Out value={out} tone={mode === 'enc' ? 'cipher' : 'data'} />
      </Field>
      <Field label="对齐来看" hint={`前 ${n} 个字母`}>
        <Out value={aligned} copy={false} />
      </Field>
      <KV
        items={[
          ['明文重合指数', indexOfCoincidence(plain).toFixed(3)],
          ['密文重合指数', indexOfCoincidence(cipher).toFixed(3)],
        ]}
      />
      <Note>
        重合指数（IC）：英文 ≈ 0.067，完全随机 ≈ 0.038。密钥越长，密文的 IC 越接近随机 ——
        破解者正是靠它反推密钥长度（文本较短时数值会有波动）。
      </Note>
    </Panel>
  );
};
