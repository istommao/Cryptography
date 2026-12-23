import React, { useState } from 'react';
import { Figure, Box, Arrow, Txt, Dot, G, Panel, Field, Range, Out, Note } from '../../kit';

/** 图解：Shor 与 Grover 分别打击什么 */
export const QuantumImpactFigure = () => (
  <Figure h={272} caption="Shor 让今天的公钥密码「归零」，Grover 只让对称密码和哈希「打对折」">
    {/* 左：Shor */}
    <Box
      x={20}
      y={14}
      w={290}
      h={54}
      tone="secret"
      title="Shor 算法 · 1994"
      sub="高效分解大整数、求离散对数"
    />
    <Box x={20} y={92} w={90} h={50} tone="secret" title="RSA" sub="加密 / 签名" />
    <Box x={120} y={92} w={90} h={50} tone="secret" title="DH" sub="密钥交换" />
    <Box x={220} y={92} w={90} h={50} tone="secret" title="ECC" sub="椭圆曲线" />
    <Arrow x1={65} y1={68} x2={65} y2={89} tone="secret" />
    <Arrow x1={165} y1={68} x2={165} y2={89} tone="secret" />
    <Arrow x1={265} y1={68} x2={265} y2={89} tone="secret" />
    <Txt x={165} y={166} tone="secret" bold>
      ⛔ 私钥可被直接算出，加长密钥也没用
    </Txt>
    <Arrow x1={165} y1={176} x2={165} y2={203} />
    <Box
      x={20}
      y={206}
      w={290}
      h={54}
      tone="public"
      title="换用后量子算法"
      sub="ML-KEM · ML-DSA · SLH-DSA"
    />

    <Arrow x1={320} y1={14} x2={320} y2={260} head={false} dashed />

    {/* 右：Grover */}
    <Box
      x={330}
      y={14}
      w={290}
      h={54}
      tone="key"
      title="Grover 算法 · 1996"
      sub="暴力搜索获得「开平方」加速"
    />
    <Box x={330} y={92} w={90} h={50} tone="key" title="AES-128" sub="128 → 64 位" />
    <Box x={430} y={92} w={90} h={50} tone="public" title="AES-256" sub="256 → 128 位" />
    <Box x={530} y={92} w={90} h={50} tone="public" title="SHA-384" sub="384 → 192 位" />
    <Arrow x1={375} y1={68} x2={375} y2={89} tone="key" />
    <Arrow x1={475} y1={68} x2={475} y2={89} tone="key" />
    <Arrow x1={575} y1={68} x2={575} y2={89} tone="key" />
    <Txt x={475} y={166} tone="key" bold>
      ⚠️ 安全强度减半，但没有被攻破
    </Txt>
    <Arrow x1={475} y1={176} x2={475} y2={203} />
    <Box
      x={330}
      y={206}
      w={290}
      h={54}
      tone="public"
      title="加长密钥 / 摘要即可"
      sub="AES-256 · SHA-384 依然安全"
    />
  </Figure>
);

/** 图解：先存储，后解密 */
export const HndlFigure = () => (
  <Figure h={212} caption="Harvest Now, Decrypt Later：今天截获的密文，可以等到将来再破解">
    <Box x={40} y={26} w={140} h={52} tone="cipher" title="① 截获密文" sub="🕵️ 先存起来" />
    <Box
      x={290}
      y={26}
      w={160}
      h={52}
      tone="secret"
      title="② 量子计算机出现"
      sub="Shor 算出私钥"
      size={14}
    />
    <Box x={470} y={26} w={140} h={52} tone="data" title="③ 解开旧密文" sub="秘密曝光" />

    <Arrow x1={30} y1={128} x2={614} y2={128} />
    <Arrow x1={110} y1={78} x2={110} y2={119} head={false} dashed />
    <Arrow x1={370} y1={78} x2={370} y2={119} head={false} dashed />
    <Arrow x1={540} y1={78} x2={540} y2={119} head={false} dashed />

    <G tone="cipher">
      <rect className="ck-shape" x={110} y={123} width={260} height={10} rx={5} />
    </G>
    <Txt x={240} y={112} tone="cipher" size={12.5}>
      💾 密文被长期保存
    </Txt>
    <Dot x={110} y={128} r={7} tone="cipher" />
    <Dot x={370} y={128} r={7} tone="secret" />
    <Dot x={540} y={128} r={7} tone="data" />

    <Txt x={110} y={154} bold>
      今天
    </Txt>
    <Txt x={370} y={154} bold>
      未来某一天
    </Txt>

    <G tone="key">
      <path className="ck-stroke" d="M110,170 V178 H600 V170" />
    </G>
    <Txt x={355} y={200} tone="key">
      保密期限若超过「那一天」→ 今天的通信其实已经泄密
    </Txt>
  </Figure>
);

const barBase: React.CSSProperties = {
  height: 30,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 12.5,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  boxSizing: 'border-box',
};

const seg = (tone: string, flex: number, label: string): React.ReactNode => (
  <div
    style={{
      ...barBase,
      flex: `${flex} 0 0`,
      minWidth: 0,
      background: `var(--ck-${tone}-f)`,
      border: `1px solid var(--ck-${tone}-s)`,
      color: `var(--ck-${tone}-c)`,
    }}
    title={label}
  >
    {label}
  </div>
);

/** 工具：Mosca 不等式 X + Y > Z */
export const MoscaTool = () => {
  const [x, setX] = useState(10);
  const [y, setY] = useState(5);
  const [z, setZ] = useState(12);
  const total = Math.max(x + y, z);
  const risk = x + y - z;
  const years = (v: number) => `${v} 年`;
  return (
    <Panel title="Mosca 不等式" desc="X + Y > Z 就该现在行动">
      <Field label="X · 数据需要保密多久" hint="病历、合同、国家机密往往是几十年">
        <Range value={x} onChange={setX} min={1} max={30} format={years} />
      </Field>
      <Field label="Y · 把系统迁移到后量子算法要多久" hint="大型组织常以年计">
        <Range value={y} onChange={setY} min={1} max={15} format={years} />
      </Field>
      <Field label="Z · 你估计多久后出现能破解 RSA / ECC 的量子计算机" hint="没人知道确切答案">
        <Range value={z} onChange={setZ} min={1} max={40} format={years} />
      </Field>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', borderRadius: 8, overflow: 'hidden' }}>
          {seg('data', y, `Y 迁移 ${y} 年`)}
          {seg('key', x, `X 保密 ${x} 年`)}
          {total > x + y && <div style={{ flex: `${total - x - y} 0 0` }} />}
        </div>
        <div style={{ display: 'flex', borderRadius: 8, overflow: 'hidden' }}>
          {seg('public', z, `Z 量子计算机到来前 ${z} 年`)}
          {risk > 0 && seg('secret', risk, `暴露 ${risk} 年`)}
        </div>
      </div>

      <Out
        copy={false}
        mono={false}
        tone={risk > 0 ? 'secret' : 'public'}
        value={
          risk > 0
            ? `X + Y = ${
                x + y
              } > Z = ${z}：有 ${risk} 年的数据会在保密期内被解开 —— 现在就该开始迁移。`
            : `X + Y = ${x + y} ≤ Z = ${z}：按这个估计还来得及，但 Z 只是猜测，留足余量更稳妥。`
        }
      />
      <Note>来自密码学家 Michele Mosca。它不预测量子计算机哪年出现，只告诉你「等不等得起」。</Note>
    </Panel>
  );
};
