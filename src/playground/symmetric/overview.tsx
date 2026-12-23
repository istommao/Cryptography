import React from 'react';
import { Figure, Box, Arrow, Txt, Actor, Dot, G } from '../../kit';

/** 图解：加密、解密用同一把密钥 */
export const SameKeyFigure = () => (
  <Figure
    h={196}
    caption="对称加密：加密和解密用同一把密钥 —— 又快又简单，难点是怎么把密钥安全地交到对方手里"
  >
    <Actor x={36} y={80} emoji="👩" name="Alice" r={20} />
    <Actor x={604} y={80} emoji="👨" name="Bob" r={20} />

    <Box x={70} y={58} w={80} h={44} tone="data" title="Hello" sub="明文" />
    <Arrow x1={152} y1={80} x2={178} y2={80} />
    <Box x={180} y={58} w={70} h={44} title="加密" />
    <Arrow x1={252} y1={80} x2={278} y2={80} />
    <Box x={280} y={58} w={80} h={44} tone="cipher" title="x9$Kq" sub="密文" mono />
    <Arrow x1={362} y1={80} x2={388} y2={80} />
    <Box x={390} y={58} w={70} h={44} title="解密" />
    <Arrow x1={462} y1={80} x2={488} y2={80} />
    <Box x={490} y={58} w={80} h={44} tone="data" title="Hello" sub="明文" />

    <Txt x={320} y={40} muted size={12.5}>
      🕵️ 窃听者只能看到乱码
    </Txt>

    <Box x={255} y={146} w={130} h={36} tone="key" title="🔑 同一把密钥" />
    <Arrow x1={270} y1={144} x2={218} y2={106} tone="key" />
    <Arrow x1={370} y1={144} x2={422} y2={106} tone="key" />
  </Figure>
);

/** 图解：分组密码 vs 流密码 */
export const BlockVsStreamFigure = () => {
  const cols = [30, 125, 220];
  return (
    <Figure
      h={226}
      caption="分组密码一次加密固定大小的一块；流密码先生成密钥流，再和明文逐字节异或"
    >
      <Txt x={155} y={24} bold>
        分组密码 Block Cipher
      </Txt>
      {cols.map((x, i) => (
        <React.Fragment key={x}>
          <Box x={x} y={40} w={80} h={32} tone="data" title={`明文块 ${i + 1}`} size={13} />
          <Arrow x1={x + 40} y1={74} x2={x + 40} y2={94} />
          <Box x={x} y={96} w={80} h={32} tone="key" title="🔑 AES" size={13} />
          <Arrow x1={x + 40} y1={130} x2={x + 40} y2={150} />
          <Box x={x} y={152} w={80} h={32} tone="cipher" title={`密文块 ${i + 1}`} size={13} />
        </React.Fragment>
      ))}
      <Txt x={155} y={210} muted size={12.5}>
        每块 16 字节，怎么串起来靠"分组模式"
      </Txt>

      <G dashed>
        <line className="ck-stroke ck-stroke-border" x1={320} y1={14} x2={320} y2={214} />
      </G>

      <Txt x={485} y={24} bold>
        流密码 Stream Cipher
      </Txt>
      <Box x={400} y={40} w={170} h={32} tone="key" title="🔑 密钥 + nonce" size={13} />
      <Arrow x1={485} y1={74} x2={485} y2={94} />
      <Box x={400} y={96} w={170} h={32} tone="key" title="密钥流 1011 0100 …" size={13} mono />
      <Arrow x1={485} y1={130} x2={485} y2={154} />
      <Box x={345} y={152} w={80} h={32} tone="data" title="明文" size={13} />
      <Arrow x1={427} y1={168} x2={470} y2={168} />
      <Dot x={485} y={168} r={13} title="+" size={18} />
      <Arrow x1={500} y1={168} x2={543} y2={168} />
      <Box x={545} y={152} w={80} h={32} tone="cipher" title="密文" size={13} />
      <Txt x={485} y={210} muted size={12.5}>
        代表：ChaCha20；AES-CTR / GCM 也是这种用法
      </Txt>
    </Figure>
  );
};
