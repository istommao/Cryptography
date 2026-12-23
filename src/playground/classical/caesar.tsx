import React, { useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Panel,
  Row,
  Field,
  TextIn,
  Range,
  Seg,
  Out,
  Note,
} from '../../kit';

const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const caesar = (text: string, k: number) =>
  text.replace(/[a-z]/gi, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(((((ch.charCodeAt(0) - base + k) % 26) + 26) % 26) + base);
  });

/** 图解：字母表整体平移 3 位 */
export const CaesarFigure = () => {
  const k = 3;
  const cell = 22;
  const x0 = 56;
  const hot = 'HELO';
  return (
    <Figure h={236} caption="凯撒密码：把字母表整体向后平移 k 位，k 就是密钥（这里 k = 3）">
      <Txt x={x0 - 10} y={49} anchor="end" bold>
        明文
      </Txt>
      <Txt x={x0 - 10} y={119} anchor="end" bold>
        密文
      </Txt>
      {A.split('').map((ch, i) => {
        const on = hot.includes(ch);
        return (
          <React.Fragment key={ch}>
            <Box
              x={x0 + i * cell}
              y={30}
              w={cell - 3}
              h={28}
              r={5}
              tone={on ? 'data' : 'muted'}
              title={ch}
              size={12.5}
              mono
            />
            <Box
              x={x0 + i * cell}
              y={100}
              w={cell - 3}
              h={28}
              r={5}
              tone={on ? 'cipher' : 'muted'}
              title={A[(i + k) % 26]}
              size={12.5}
              mono
            />
            {on && (
              <Arrow
                x1={x0 + i * cell + 9.5}
                y1={61}
                x2={x0 + i * cell + 9.5}
                y2={97}
                tone="cipher"
              />
            )}
          </React.Fragment>
        );
      })}
      <Txt x={x0 + 26 * cell + 4} y={84} anchor="end" muted size={12}>
        +3
      </Txt>

      <Box x={110} y={166} w={120} h={48} tone="data" title="HELLO" sub="明文" mono />
      <Arrow x1={234} y1={190} x2={406} y2={190} />
      <Box x={270} y={172} w={100} h={36} tone="key" title="🔑 k = 3" />
      <Box x={410} y={166} w={120} h={48} tone="cipher" title="KHOOR" sub="密文" mono />
    </Figure>
  );
};

/** 工具：加解密 + 暴力破解 */
export const CaesarTool = () => {
  const [text, setText] = useState('Attack at dawn');
  const [k, setK] = useState(3);
  const [mode, setMode] = useState<'enc' | 'dec'>('enc');
  const out = caesar(text, mode === 'enc' ? k : -k);
  const target = mode === 'enc' ? out : text;
  return (
    <Panel title="凯撒密码" desc="拖动滑块改变密钥；下方演示为什么它一攻即破">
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
        <Field label="密钥 k（平移位数）">
          <Range value={k} onChange={setK} min={1} max={25} />
        </Field>
      </Row>
      <Field label={mode === 'enc' ? '明文' : '密文'}>
        <TextIn value={text} onChange={setText} rows={2} mono />
      </Field>
      <Field label={mode === 'enc' ? '密文' : '明文'}>
        <Out value={out} tone={mode === 'enc' ? 'cipher' : 'data'} />
      </Field>
      <Field label="暴力破解" hint="密钥只有 25 种，全部列出来，一眼就能认出明文">
        <Out
          copy={false}
          style={{ maxHeight: 168 }}
          value={Array.from({ length: 25 }, (_, i) => i + 1)
            .map((s) => `k=${String(s).padStart(2, ' ')}  ${caesar(target, -s)}`)
            .join('\n')}
        />
      </Field>
      <Note>ROT13 就是 k = 13 的凯撒密码：加密两次等于没加密。</Note>
    </Panel>
  );
};
