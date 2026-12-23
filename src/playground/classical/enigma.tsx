import React, { useMemo, useState } from 'react';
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
import { enigma, EnigmaStep } from './algo';

/** 图解：按下 A 之后电流走过的完整回路（字母为真实计算结果） */
export const EnigmaFigure = () => {
  const p = enigma('A', ['I', 'II', 'III'], 'AAA')[0].path;
  const xs = [16, 116, 216, 316, 416, 516];
  const w = 72;
  const fy = 112; // 去程
  const by = 158; // 回程
  const boxes: [string, string, 'plain' | 'key'][] = [
    ['键盘/灯板', '', 'plain'],
    ['插线板', '成对互换', 'key'],
    ['转子 III', '每键转一格', 'key'],
    ['转子 II', '满圈进位', 'key'],
    ['转子 I', '最慢', 'key'],
  ];
  return (
    <Figure
      h={206}
      caption="按下 A：电流穿过插线板和三个转子，被反射器折回，再原路穿回来点亮 B。每按一键，转子先转一格，线路随之改变"
    >
      {boxes.map(([t, s, tone], i) => (
        <React.Fragment key={t}>
          <Box x={xs[i]} y={36} w={w} h={150} tone={tone} />
          <Txt x={xs[i] + w / 2} y={60} bold size={13}>
            {t}
          </Txt>
          {s && (
            <Txt x={xs[i] + w / 2} y={78} muted size={12}>
              {s}
            </Txt>
          )}
          {i > 0 && (
            <>
              <Arrow
                x1={xs[i] + 4}
                y1={fy}
                x2={xs[i] + w - 4}
                y2={fy}
                head={false}
                dashed
                tone="data"
              />
              <Arrow
                x1={xs[i] + w - 4}
                y1={by}
                x2={xs[i] + 4}
                y2={by}
                head={false}
                dashed
                tone="cipher"
              />
            </>
          )}
        </React.Fragment>
      ))}
      <Box x={516} y={36} w={108} h={150} tone="plain" />
      <Txt x={570} y={60} bold size={13}>
        反射器 B
      </Txt>
      <Txt x={570} y={78} muted size={12}>
        折返
      </Txt>
      <G tone="plain">
        <path className="ck-stroke" d={`M516,${fy} H566 A23,23 0 0 1 566,${by} H516`} />
      </G>
      <Txt x={52} y={fy + 5} size={13} tone="data" bold>
        ⌨️ 按 A
      </Txt>
      <Txt x={52} y={by + 5} size={13} tone="cipher" bold>
        💡 亮 {p[9]}
      </Txt>
      {[0, 1, 2, 3, 4].map((i) => (
        <React.Fragment key={i}>
          <Arrow
            x1={xs[i] + w}
            y1={fy}
            x2={xs[i + 1]}
            y2={fy}
            tone="data"
            label={<tspan className="ck-mono">{p[i]}</tspan>}
          />
          <Arrow
            x1={xs[i + 1]}
            y1={by}
            x2={xs[i] + w}
            y2={by}
            tone="cipher"
            label={<tspan className="ck-mono">{p[9 - i]}</tspan>}
          />
        </React.Fragment>
      ))}
    </Figure>
  );
};

const ORDERS = ['I-II-III', 'I-III-II', 'II-I-III', 'II-III-I', 'III-I-II', 'III-II-I'];

/** 工具：Enigma I 模拟器 */
export const EnigmaTool = () => {
  const [order, setOrder] = useState(ORDERS[0]);
  const [start, setStart] = useState('AAA');
  const [plug, setPlug] = useState('');
  const [text, setText] = useState('HELLO WORLD');

  const startOk = /^[A-Za-z]{3}$/.test(start);
  const { steps, error } = useMemo(() => {
    if (!startOk) return { steps: [] as EnigmaStep[], error: '起始位置要填 3 个字母，例如 AAA' };
    try {
      return {
        steps: enigma(text, order.split('-') as [string, string, string], start, plug),
        error: '',
      };
    } catch (e: any) {
      return { steps: [] as EnigmaStep[], error: String(e.message || e) };
    }
  }, [order, start, plug, text, startOk]);

  const out = steps.map((s) => s.output).join('');
  const trace = steps
    .slice(-12)
    .map((s, i) => {
      const n = steps.length - Math.min(steps.length, 12) + i + 1;
      return `#${String(n).padStart(2, ' ')}  转子 ${s.pos}   ${s.input} → ${s.output}`;
    })
    .join('\n');
  return (
    <Panel title="Enigma I 模拟器" desc="三个转子 + 反射器 B，环位固定为 AAA">
      <Field label="转子顺序（左 - 中 - 右）">
        <Seg value={order} onChange={setOrder} options={ORDERS} />
      </Field>
      <Row>
        <Field label="起始位置" hint="3 个字母">
          <TextIn value={start} onChange={(v) => setStart(v.toUpperCase())} mono maxLength={3} />
        </Field>
        <Field label="插线板（可选）" hint="如 AB CD EF">
          <TextIn
            value={plug}
            onChange={(v) => setPlug(v.toUpperCase())}
            mono
            placeholder="不接线"
          />
        </Field>
      </Row>
      <Field label="输入" hint="只处理 A–Z，其余忽略">
        <TextIn value={text} onChange={setText} rows={2} mono />
      </Field>
      <Err>{error}</Err>
      <Field label="输出">
        <Out value={out} tone="cipher" />
      </Field>
      <Field label="逐键记录" hint="最近 12 键：先步进，再加密">
        <Out value={trace} copy={false} style={{ maxHeight: 190 }} />
      </Field>
      <KV
        items={[
          [
            '转子现在停在',
            steps.length ? steps[steps.length - 1].pos : startOk ? start.toUpperCase() : '—',
          ],
        ]}
      />
      <Note>
        加密和解密是同一个操作：把密文用<b>相同的设置</b>再打一遍，出来的就是明文。试试输入 AAAAA ——
        输出里永远不会出现 A。
      </Note>
    </Panel>
  );
};
