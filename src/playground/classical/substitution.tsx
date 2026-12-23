import React, { useMemo, useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Panel,
  Row,
  Field,
  TextIn,
  Seg,
  Btn,
  Out,
  Note,
  Err,
} from '../../kit';
import { ALPHA, ENGLISH_FREQ, isPermutation, letterFreq, substitute } from './algo';

const DEMO_KEY = 'QWERTYUIOPASDFGHJKLZXCVBNM';

/** 图解：字母表被任意打乱 */
export const SubstitutionFigure = () => {
  const cell = 22;
  const x0 = 56;
  const hot = 'HELO';
  return (
    <Figure h={236} caption="替换密码：每个字母固定换成另一个字母，密钥就是这张打乱的对照表">
      <Txt x={x0 - 10} y={49} anchor="end" bold>
        明文
      </Txt>
      <Txt x={x0 - 10} y={119} anchor="end" bold>
        密文
      </Txt>
      {ALPHA.split('').map((ch, i) => {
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
              tone={on ? 'cipher' : 'key'}
              title={DEMO_KEY[i]}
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
      <Box x={90} y={166} w={120} h={48} tone="data" title="HELLO" sub="明文" mono />
      <Arrow x1={214} y1={190} x2={426} y2={190} />
      <Box x={252} y={172} w={136} h={36} tone="key" title="🔑 乱序字母表" />
      <Box
        x={430}
        y={166}
        w={120}
        h={48}
        tone="cipher"
        title={substitute('HELLO', DEMO_KEY)}
        sub="密文"
        mono
      />
    </Figure>
  );
};

const randomKey = () => {
  const a = ALPHA.split('');
  const r = new Uint32Array(26);
  crypto.getRandomValues(r);
  for (let i = 25; i > 0; i--) {
    const j = r[i] % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.join('');
};

/** 26 根柱子的频率图（HTML 实现，随容器自适应） */
const Bars: React.FC<{ items: { label: string; value: number }[]; tone: 'cipher' | 'data' }> = ({
  items,
  tone,
}) => {
  const max = Math.max(...items.map((i) => i.value), 0.001);
  return (
    <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
      {items.map((it) => (
        <div
          key={it.label}
          style={{ flex: 1, minWidth: 0, textAlign: 'center' }}
          title={`${it.label} ${it.value.toFixed(1)}%`}
        >
          <div style={{ height: 56, display: 'flex', alignItems: 'flex-end' }}>
            <div
              style={{
                width: '100%',
                height: `${Math.max((it.value / max) * 100, 2)}%`,
                background: `var(--ck-${tone}-s)`,
                borderRadius: '3px 3px 0 0',
                opacity: it.value ? 1 : 0.25,
              }}
            />
          </div>
          <div
            className="ck-mono"
            style={{ fontSize: 11, lineHeight: '18px', color: 'var(--ck-muted)' }}
          >
            {it.label}
          </div>
        </div>
      ))}
    </div>
  );
};

const SAMPLE =
  'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of light, it was the season of darkness.';

const STANDARD = Object.keys(ENGLISH_FREQ)
  .map((label) => ({ label, value: ENGLISH_FREQ[label] }))
  .sort((a, b) => b.value - a.value);

/** 工具：加解密 + 频率分析 */
export const SubstitutionTool = () => {
  const [text, setText] = useState(SAMPLE);
  const [key, setKey] = useState(DEMO_KEY);
  const [mode, setMode] = useState<'enc' | 'dec'>('enc');
  const ok = isPermutation(key);
  const out = ok ? substitute(text, key, mode === 'dec') : '';
  const cipher = mode === 'enc' ? out : text;
  const freq = useMemo(() => letterFreq(cipher), [cipher]);
  // 最朴素的破解：密文频率第 n 高的字母，直接猜成英文频率第 n 高的字母
  const guess = useMemo(() => {
    const map: Record<string, string> = {};
    freq.forEach((f, i) => (map[f.label] = STANDARD[i].label));
    return cipher.replace(/[a-z]/gi, (ch) => {
      const g = map[ch.toUpperCase()];
      return ch === ch.toUpperCase() ? g : g.toLowerCase();
    });
  }, [cipher, freq]);
  return (
    <Panel title="替换密码 + 频率分析" desc="换一把随机密钥，看看频率图会不会出卖它">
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
        <Field label="密钥（A–Z 分别换成什么）">
          <TextIn value={key} onChange={(v) => setKey(v.toUpperCase())} mono maxLength={26} />
        </Field>
        <Btn ghost onClick={() => setKey(randomKey())}>
          🎲 随机密钥
        </Btn>
      </Row>
      {!ok && <Err>密钥必须是 26 个字母的一个排列（每个字母恰好出现一次）</Err>}
      <Field label={mode === 'enc' ? '明文（英文）' : '密文'}>
        <TextIn value={text} onChange={setText} rows={3} mono />
      </Field>
      <Field label={mode === 'enc' ? '密文' : '明文'}>
        <Out value={out} tone={mode === 'enc' ? 'cipher' : 'data'} />
      </Field>
      <Field label="密文的字母频率" hint="从高到低排列">
        <Bars items={freq} tone="cipher" />
      </Field>
      <Field label="英文的标准频率" hint="E T A O I N … 形状几乎一样">
        <Bars items={STANDARD} tone="data" />
      </Field>
      <Field label="按频率排名硬猜" hint="第 n 高的密文字母 → 第 n 高的英文字母">
        <Out value={guess} copy={false} />
      </Field>
      <Note>
        只靠排名就能猜中一部分字母；再结合 THE、AND
        等常见词和双字母组合，几百个字母的密文就能完全还原。
      </Note>
    </Panel>
  );
};
