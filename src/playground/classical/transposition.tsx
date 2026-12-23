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
  Range,
  Seg,
  Out,
  Note,
} from '../../kit';
import { railDecrypt, railEncrypt, railOf } from './algo';

/** 图解：3 栏栅栏的之字形 */
export const RailFenceFigure = () => {
  const text = 'HELLOWORLD';
  const rails = 3;
  const cell = 46;
  const x0 = 110;
  const y0 = 34;
  const gap = 42;
  const pts = text
    .split('')
    .map((ch, i) => ({ ch, x: x0 + i * cell, y: y0 + railOf(i, rails) * gap }));
  const rows = [0, 1, 2].map((r) =>
    pts
      .filter((_, i) => railOf(i, rails) === r)
      .map((p) => p.ch)
      .join(''),
  );
  const rowX = [150, 262, 414];
  const rowW = [84, 124, 64];
  return (
    <Figure h={250} caption="栅栏密码：明文按之字形写成 3 栏，再一栏一栏横着读出来">
      {[0, 1, 2].map((r) => (
        <Txt key={r} x={x0 - 30} y={y0 + r * gap + 5} anchor="end" muted size={12.5}>
          第 {r + 1} 栏
        </Txt>
      ))}
      <G tone="data" dashed>
        <path
          className="ck-stroke"
          d={pts.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ')}
        />
      </G>
      {pts.map((p, i) => (
        <Box
          key={i}
          x={p.x - 14}
          y={p.y - 14}
          w={28}
          h={28}
          r={14}
          tone="data"
          title={p.ch}
          size={13.5}
          mono
        />
      ))}
      <Arrow x1={320} y1={148} x2={320} y2={178} label="逐栏读出" dx={36} dy={5} />
      {rows.map((s, r) => (
        <Box
          key={r}
          x={rowX[r]}
          y={186}
          w={rowW[r]}
          h={44}
          tone="cipher"
          title={s}
          sub={`第 ${r + 1} 栏`}
          mono
        />
      ))}
      <Txt x={250} y={213} muted>
        +
      </Txt>
      <Txt x={400} y={213} muted>
        +
      </Txt>
    </Figure>
  );
};

/** 之字形网格（HTML） */
const ZigZag: React.FC<{ text: string; rails: number }> = ({ text, rails }) => {
  const chars = Array.from(text).slice(0, 48);
  return (
    <div style={{ overflowX: 'auto' }}>
      <div
        className="ck-mono"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${Math.max(chars.length, 1)}, 20px)`,
          gridTemplateRows: `repeat(${rails}, 22px)`,
          gap: 2,
          fontSize: 13,
          width: 'max-content',
        }}
      >
        {Array.from({ length: rails }, (_, r) =>
          chars.map((ch, i) => {
            const on = railOf(i, rails) === r;
            return (
              <span
                key={`${r}-${i}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 5,
                  border: `1px solid ${on ? 'var(--ck-data-s)' : 'transparent'}`,
                  background: on ? 'var(--ck-data-f)' : 'var(--ck-panel)',
                  color: 'var(--ck-data-c)',
                  fontWeight: 600,
                  whiteSpace: 'pre',
                }}
              >
                {on ? ch : ''}
              </span>
            );
          }),
        )}
      </div>
    </div>
  );
};

/** 工具：栅栏加解密 + 之字形可视化 */
export const RailFenceTool = () => {
  const [text, setText] = useState('WEAREDISCOVEREDFLEEATONCE');
  const [rails, setRails] = useState(3);
  const [mode, setMode] = useState<'enc' | 'dec'>('enc');
  const out = mode === 'enc' ? railEncrypt(text, rails) : railDecrypt(text, rails);
  const plain = mode === 'enc' ? text : out;
  return (
    <Panel title="栅栏密码" desc="拖动栏数，看字母怎样沿之字形排开">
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
        <Field label="栏数（密钥）">
          <Range value={rails} onChange={setRails} min={2} max={8} />
        </Field>
      </Row>
      <Field label={mode === 'enc' ? '明文' : '密文'}>
        <TextIn value={text} onChange={setText} rows={2} mono />
      </Field>
      <Field label="之字形排列" hint="明文的前 48 个字符">
        <ZigZag text={plain} rails={rails} />
      </Field>
      <Field label={mode === 'enc' ? '密文' : '明文'}>
        <Out value={out} tone={mode === 'enc' ? 'cipher' : 'data'} />
      </Field>
      <Note>
        字母一个没变，只是换了位置 —— 所以字母频率和明文完全相同，密钥（栏数）也屈指可数。
      </Note>
    </Panel>
  );
};
