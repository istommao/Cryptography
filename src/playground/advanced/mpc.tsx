import React, { useMemo, useState } from 'react';
import { Figure, Box, Txt, Actor, Panel, Row, Field, NumIn, Seg, Btn, Out, Note } from '../../kit';
import type { Tone } from '../../kit';

// ───────────── 图解：三方加法秘密分享求和 ─────────────

const COLS = [230, 380, 530];
const PEOPLE: [string, string, number, number[]][] = [
  ['Alice', '👩', 50, [12, 30, 8]],
  ['Bob', '👨', 70, [25, 5, 40]],
  ['Carol', '🧑', 60, [33, 20, 7]],
];

export const MpcFigure = () => {
  const sums = COLS.map((_, j) => PEOPLE.reduce((s, p) => s + p[3][j], 0));
  return (
    <Figure
      h={352}
      caption="每人把工资拆成 3 个随机数分给大家。每个人只见过自己那一列随机数，合起来却算出了总和"
    >
      {COLS.map((x, j) => (
        <React.Fragment key={j}>
          <Box x={x - 62} y={84} w={124} h={196} tone="muted" dashed />
          <Actor x={x} y={30} r={18} emoji={PEOPLE[j][1]} name={`${PEOPLE[j][0]} 收到的`} />
        </React.Fragment>
      ))}
      {PEOPLE.map(([name, , salary, shares], i) => (
        <React.Fragment key={name}>
          <Txt x={156} y={115 + i * 42} anchor="end" tone="secret" bold>
            {name} 的 {salary} =
          </Txt>
          {shares.map((s, j) => (
            <React.Fragment key={j}>
              <Box
                x={COLS[j] - 44}
                y={96 + i * 42}
                w={88}
                h={30}
                tone="cipher"
                title={s}
                size={14}
                mono
              />
              {j < 2 && (
                <Txt x={(COLS[j] + COLS[j + 1]) / 2} y={116 + i * 42} muted bold>
                  +
                </Txt>
              )}
            </React.Fragment>
          ))}
        </React.Fragment>
      ))}
      <Txt x={156} y={251} anchor="end" bold>
        各自相加并公布
      </Txt>
      {sums.map((s, j) => (
        <React.Fragment key={j}>
          <Box x={COLS[j] - 44} y={232} w={88} h={30} tone="hash" title={s} size={14} mono />
          {j < 2 && (
            <Txt x={(COLS[j] + COLS[j + 1]) / 2} y={252} muted bold>
              +
            </Txt>
          )}
        </React.Fragment>
      ))}
      <Box
        x={168}
        y={296}
        w={424}
        h={42}
        tone="public"
        title={`${sums.join(' + ')} = ${sums.reduce((a, b) => a + b, 0)} → 平均工资 60`}
      />
    </Figure>
  );
};

// ───────────── 工具 ─────────────

const M = 1000000; // 所有运算对 M 取模
const NAMES = ['Alice', 'Bob', 'Carol'];

const rand = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % M;
};

/** 把 v 拆成 3 个随机份额，三者之和 ≡ v (mod M) */
export const share3 = (v: number): number[] => {
  const s0 = rand();
  const s1 = rand();
  return [s0, s1, (((v - s0 - s1) % M) + M) % M];
};

const cell = (tone: Tone | null, dim?: boolean): React.CSSProperties => ({
  padding: '6px 8px',
  borderRadius: 8,
  textAlign: 'center',
  border: `1px solid ${tone ? `var(--ck-${tone}-s)` : 'transparent'}`,
  background: tone ? `var(--ck-${tone}-f)` : 'transparent',
  color: tone ? `var(--ck-${tone}-c)` : 'var(--ck-muted)',
  opacity: dim ? 0.55 : 1,
  minWidth: 0,
  wordBreak: 'break-all',
});

export const MpcSumTool = () => {
  const [vals, setVals] = useState([50, 70, 60]);
  const [seed, setSeed] = useState(0);
  const [view, setView] = useState<string>('all');

  const shares = useMemo(() => vals.map((v) => share3(Math.round(v))), [vals, seed]);
  const partial = [0, 1, 2].map((j) => (shares[0][j] + shares[1][j] + shares[2][j]) % M);
  const total = (partial[0] + partial[1] + partial[2]) % M;
  const me = view === 'all' ? -1 : Number(view);
  const sees = (i: number, j: number) => me < 0 || me === i || me === j;

  const setVal = (i: number, v: number) => setVals((a) => a.map((x, k) => (k === i ? v : x)));

  return (
    <Panel title="三方求和" desc="算出工资总和，但谁也看不到别人的工资">
      <Row>
        {NAMES.map((nm, i) => (
          <Field key={nm} label={`${nm} 的工资`} basis={112}>
            <NumIn value={vals[i]} onChange={(v) => setVal(i, v)} min={0} max={300000} />
          </Field>
        ))}
        <Btn ghost onClick={() => setSeed((s) => s + 1)}>
          重新拆分
        </Btn>
      </Row>
      <Field label="切换视角：这个人实际能看到什么" inline>
        <Seg
          value={view}
          onChange={setView}
          options={[
            { value: 'all', label: '上帝视角' },
            { value: '0', label: 'Alice' },
            { value: '1', label: 'Bob' },
            { value: '2', label: 'Carol' },
          ]}
        />
      </Field>

      <div
        className="ck-mono"
        style={{
          display: 'grid',
          gridTemplateColumns: '1.5fr repeat(3, 1fr)',
          gap: 6,
          fontSize: 13,
          alignItems: 'center',
        }}
      >
        <div />
        {NAMES.map((nm) => (
          <div key={nm} style={cell(null)}>
            发给 {nm}
          </div>
        ))}
        {NAMES.map((nm, i) => (
          <React.Fragment key={nm}>
            <div style={{ ...cell(me < 0 || me === i ? 'secret' : 'muted'), textAlign: 'left' }}>
              {nm}：{me < 0 || me === i ? Math.round(vals[i]) : '？'} =
            </div>
            {[0, 1, 2].map((j) => (
              <div key={j} style={cell(sees(i, j) ? 'cipher' : 'muted', !sees(i, j))}>
                {sees(i, j) ? shares[i][j] : '？'}
              </div>
            ))}
          </React.Fragment>
        ))}
        <div style={{ ...cell(null), textAlign: 'left' }}>每列相加（公布）</div>
        {partial.map((p, j) => (
          <div key={j} style={cell('hash')}>
            {p}
          </div>
        ))}
      </div>

      <Field label="三个小计相加（对 1 000 000 取模）">
        <Out value={`总和 = ${total}，平均 = ${(total / 3).toFixed(2)}`} tone="public" />
      </Field>
      <Note>
        {me < 0
          ? '每个份额都是 0 ~ 999999 的随机数，单看任何一格都不含工资信息。切换到某个人的视角看看。'
          : `${NAMES[me]} 只看得到：自己的一行、收到的一列、公布的三个小计。除了“另外两人工资之和 = 总和 − 自己”这个结果本身透露的信息，什么也推不出。`}
      </Note>
    </Panel>
  );
};
