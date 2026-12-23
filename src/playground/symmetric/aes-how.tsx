import React, { useMemo, useState } from 'react';
import { ecb } from '@noble/ciphers/aes';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Panel,
  Field,
  TextIn,
  Range,
  Btn,
  Out,
  Note,
  Err,
  Tag,
  toHex,
  fromHex,
  randomBytes,
} from '../../kit';
import { aesTrace, AesOp } from './aes-core';
import './symmetric.less';

const h2 = (b: number) => b.toString(16).padStart(2, '0');

/** 图解：4×4 状态矩阵 + 一轮的四个步骤 */
export const AesRoundFigure = () => {
  // FIPS-197 示例明文 00 11 22 … ff，按列填入
  const cell = 30;
  const steps: [string, string, string][] = [
    ['SubBytes', '查表替换', '混淆'],
    ['ShiftRows', '行循环移位', '扩散'],
    ['MixColumns', '列混合', '扩散'],
    ['AddRoundKey', '异或轮密钥', '加入密钥'],
  ];
  return (
    <Figure h={250} caption="AES 把 16 字节排成 4×4 的状态矩阵，然后一轮一轮地“搅拌”">
      <Txt x={84} y={62} bold>
        状态 State
      </Txt>
      {Array.from({ length: 16 }, (_, i) => (
        <Box
          key={i}
          x={24 + Math.floor(i / 4) * cell}
          y={74 + (i % 4) * cell}
          w={cell - 3}
          h={cell - 3}
          r={4}
          tone="data"
          title={h2(i * 17)}
          size={12}
          mono
        />
      ))}
      <Txt x={84} y={212} muted size={12.5}>
        4×4 = 16 字节
      </Txt>
      <Arrow x1={150} y1={132} x2={186} y2={132} />

      <Txt x={350} y={62} bold>
        每一轮做四件事
      </Txt>
      {steps.map(([name, what, why], i) => {
        const x = 190 + i * 113;
        return (
          <React.Fragment key={name}>
            <Box
              x={x}
              y={100}
              w={96}
              h={64}
              tone={i === 3 ? 'key' : 'plain'}
              title={name}
              sub={what}
              size={13}
            />
            {i < 3 && <Arrow x1={x + 98} y1={132} x2={x + 111} y2={132} />}
            <Txt x={x + 48} y={182} muted size={12}>
              {why}
            </Txt>
          </React.Fragment>
        );
      })}
      <Box x={529} y={40} w={96} h={30} tone="key" title="🔑 轮密钥" size={13} />
      <Arrow x1={577} y1={72} x2={577} y2={98} tone="key" />

      <Arrow
        x1={577}
        y1={192}
        x2={238}
        y2={192}
        bend={-18}
        dy={30}
        label="重复 10 / 12 / 14 轮（最后一轮没有 MixColumns）"
      />
    </Figure>
  );
};

const OP_DESC: Record<AesOp, string> = {
  Input: '',
  AddRoundKey: '每个字节与轮密钥的对应字节异或 —— 密钥就是在这一步混进来的',
  SubBytes: '每个字节查 S 盒换成另一个字节 —— 提供非线性（混淆）',
  ShiftRows: '第 0/1/2/3 行分别循环左移 0/1/2/3 格 —— 把各列的字节错开',
  MixColumns: '每一列的 4 个字节做一次矩阵乘法 —— 一个字节的变化扩散到整列',
};

const Grid: React.FC<{ title: string; bytes: Uint8Array; diff?: Uint8Array; isKey?: boolean }> = ({
  title,
  bytes,
  diff,
  isKey,
}) => (
  <div className="sym-state">
    <span>{title}</span>
    <div className={`sym-grid ck-mono${isKey ? ' sym-key' : ''}`}>
      {Array.from({ length: 16 }, (_, i) => {
        // 网格按行排，状态按列存
        const idx = (i % 4) * 4 + Math.floor(i / 4);
        return (
          <span key={i} className={diff && diff[idx] !== bytes[idx] ? 'sym-hot' : undefined}>
            {h2(bytes[idx])}
          </span>
        );
      })}
    </div>
  </div>
);

/** 工具：AES-128 单步演示 */
export const AesStepTool = () => {
  const [plain, setPlain] = useState('00112233445566778899aabbccddeeff');
  const [key, setKey] = useState('000102030405060708090a0b0c0d0e0f');
  const [n, setN] = useState(0);

  const res = useMemo(() => {
    try {
      const p = fromHex(plain);
      const k = fromHex(key);
      if (p.length !== 16) throw new Error('明文分组需要 16 字节（32 个十六进制字符）');
      if (k.length !== 16) throw new Error('密钥需要 16 字节（32 个十六进制字符）');
      const steps = aesTrace(p, k);
      const out = toHex(steps[steps.length - 1].after);
      const ok = out === toHex(ecb(k, { disablePadding: true }).encrypt(p));
      return { steps, out, ok, err: '' };
    } catch (e: any) {
      return { steps: null, out: '', ok: false, err: String(e.message || e) };
    }
  }, [plain, key]);

  const steps = res.steps;
  const i = steps ? Math.min(n, steps.length - 1) : 0;
  const st = steps && steps[i];

  return (
    <Panel title="AES-128 单步演示" desc="拖动滑块，看 16 个字节是怎么被一步步搅乱的">
      <Field label="明文分组（16 字节，十六进制）">
        <div className="sym-with-btn">
          <TextIn value={plain} onChange={setPlain} mono />
          <Btn ghost onClick={() => setPlain(toHex(randomBytes(16)))}>
            随机
          </Btn>
        </div>
      </Field>
      <Field label="密钥（16 字节，十六进制）">
        <div className="sym-with-btn">
          <TextIn value={key} onChange={setKey} mono />
          <Btn ghost onClick={() => setKey(toHex(randomBytes(16)))}>
            随机
          </Btn>
        </div>
      </Field>
      <Err>{res.err}</Err>
      {steps && st && (
        <>
          <div className="sym-stepbar">
            <Btn ghost disabled={i === 0} onClick={() => setN(i - 1)}>
              ← 上一步
            </Btn>
            <Range
              value={i}
              onChange={setN}
              min={0}
              max={steps.length - 1}
              format={(v) => `${v + 1}/${steps.length}`}
            />
            <Btn disabled={i === steps.length - 1} onClick={() => setN(i + 1)}>
              下一步 →
            </Btn>
          </div>
          <div>
            <Tag tone="primary">{st.round === 0 ? '初始轮' : `第 ${st.round} 轮`}</Tag>{' '}
            <b>{st.op}</b>
            <Note>{OP_DESC[st.op]}</Note>
          </div>
          <div className="sym-states">
            <Grid title="之前" bytes={st.before} />
            {st.roundKey && (
              <>
                <div className="sym-op">
                  <b>⊕</b>
                </div>
                <Grid title={`轮密钥 ${st.round}`} bytes={st.roundKey} isKey />
              </>
            )}
            <div className="sym-op">
              <b>{st.roundKey ? '=' : '→'}</b>
            </div>
            <Grid title="之后" bytes={st.after} diff={st.before} />
          </div>
          <Field label="最终密文" hint={res.ok ? '✓ 与标准库 AES-ECB 结果一致' : undefined}>
            <Out value={res.out} tone="cipher" />
          </Field>
          <Note>
            紫色高亮 = 这一步里发生变化的字节。试试只改明文的一个字符：两三轮之后，16 个字节就全变了
            —— 这就是"雪崩效应"。
          </Note>
        </>
      )}
    </Panel>
  );
};
