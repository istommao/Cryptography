import React from 'react';
import { Figure, Box, Arrow, Txt } from '../../kit';

/** 图解：AES 密钥就是一串随机字节 */
export const AesKeyFigure = () => {
  const rows: [string, string, number, boolean][] = [
    ['AES-128', '16 字节 · 10 轮', 150, false],
    ['AES-192', '24 字节 · 12 轮', 225, false],
    ['AES-256', '32 字节 · 14 轮', 300, true],
  ];
  return (
    <Figure
      h={176}
      caption="AES 密钥没有任何结构，就是一串由密码学安全随机数生成器（CSPRNG）产生的随机字节"
    >
      <Box x={20} y={62} w={130} h={52} title="🎲 CSPRNG" sub="安全随机数" />
      {rows.map(([name, sub, w, best], i) => (
        <React.Fragment key={name}>
          <Arrow x1={152} y1={88} x2={208} y2={35 + i * 53} />
          <Box
            x={210}
            y={14 + i * 53}
            w={w}
            h={42}
            tone="key"
            title={`🔑 ${name}`}
            sub={sub}
            size={14}
          />
          {best && (
            <Txt x={210 + w + 10} y={40 + i * 53} anchor="start" tone="public" bold size={13}>
              ✅ 首选
            </Txt>
          )}
        </React.Fragment>
      ))}
    </Figure>
  );
};

/** 图解：AES-GCM 加密后要保存/发送的三样东西 */
export const AesGcmPacketFigure = () => (
  <Figure h={150} caption="AES-GCM 的产物：IV 和 Tag 不用保密，但要和密文放在一起，解密时缺一不可">
    <Box x={20} y={16} w={120} h={38} tone="data" title="明文" size={14} />
    <Box x={160} y={16} w={130} h={38} tone="key" title="🔑 密钥" size={14} />
    <Box x={310} y={16} w={150} h={38} title="IV（随机 12 字节）" size={13.5} />
    <Arrow x1={240} y1={56} x2={240} y2={84} label="AES-GCM 加密" dx={62} dy={6} />

    <Box x={60} y={88} w={120} h={46} title="IV" sub="12 字节" />
    <Box x={184} y={88} w={270} h={46} tone="cipher" title="密文 Ciphertext" sub="与明文等长" />
    <Box x={458} y={88} w={130} h={46} tone="hash" title="Tag" sub="16 字节认证标签" />
  </Figure>
);
