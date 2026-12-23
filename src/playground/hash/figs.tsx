import React from 'react';
import { Figure, Box, Arrow, Txt, Dot, G } from '../../kit';

/** 哈希函数：任意长度输入 → 固定长度指纹 + 三个安全性质 */
export const HashIntroFigure = () => {
  const rows: [string, string, string][] = [
    ['hi', '2 字节', '8f434346…dc327aa4'],
    ['hello world', '11 字节', 'b94d27b9…e2efcde9'],
    ['100 万个 a', '约 1 MB', 'cdc76e5c…c7112cd0'],
  ];
  return (
    <Figure h={292} caption="无论输入多大，SHA-256 的输出永远是 256 位（64 个十六进制字符）">
      {rows.map(([t, s, out], i) => {
        const y = 14 + i * 54;
        return (
          <React.Fragment key={t}>
            <Box x={20} y={y} w={150} h={44} tone="data" title={t} sub={s} />
            <Arrow x1={174} y1={y + 22} x2={248} y2={90} />
            <Arrow x1={392} y1={90} x2={444} y2={y + 22} />
            <Box x={448} y={y} w={172} h={44} tone="hash" title={out} size={13} mono />
          </React.Fragment>
        );
      })}
      <Box x={252} y={54} w={136} h={72} tone="primary" title="哈希函数" sub="SHA-256" />

      <Txt x={320} y={196} muted size={12.5}>
        一个合格的密码学哈希，必须同时满足三个性质
      </Txt>
      <Box x={20} y={210} w={190} h={62} tone="public" title="① 单向" sub="由指纹推不回原文" />
      <Box
        x={225}
        y={210}
        w={190}
        h={62}
        tone="public"
        title="② 抗第二原像"
        sub="造不出同指纹的另一份"
        size={14}
      />
      <Box
        x={430}
        y={210}
        w={190}
        h={62}
        tone="public"
        title="③ 抗碰撞"
        sub="找不出两份同指纹的输入"
        size={14}
      />
    </Figure>
  );
};

/** Merkle–Damgård：MD5 / SHA-1 / SHA-2 的骨架 */
export const MerkleDamgardFigure = () => {
  const fx = [116, 266, 416];
  const blocks = ['消息块 1', '消息块 2', '末块 + 填充'];
  return (
    <Figure
      h={206}
      caption="Merkle–Damgård 结构：消息切成定长块，逐块喂给压缩函数 f，最后的内部状态就是摘要"
    >
      {fx.map((x, i) => (
        <React.Fragment key={x}>
          <Box x={x - 12} y={22} w={114} h={38} tone="data" title={blocks[i]} size={14} />
          <Arrow x1={x + 45} y1={62} x2={x + 45} y2={106} />
          <Box x={x} y={110} w={90} h={46} tone="primary" title="压缩 f" />
        </React.Fragment>
      ))}
      <Box x={16} y={110} w={60} h={46} tone="plain" title="IV" sub="初始值" />
      <Arrow x1={78} y1={133} x2={112} y2={133} />
      <Arrow x1={208} y1={133} x2={262} y2={133} label="状态" />
      <Arrow x1={358} y1={133} x2={412} y2={133} label="···" dashed />
      <Arrow x1={508} y1={133} x2={542} y2={133} />
      <Box x={546} y={110} w={78} h={46} tone="hash" title="摘要" />
      <Txt x={320} y={190} muted size={12.5}>
        摘要 = 完整的内部状态 → 拿到摘要就能"接着算"，这就是长度扩展攻击的根源
      </Txt>
    </Figure>
  );
};

/** 海绵结构：SHA-3 / Keccak */
export const SpongeFigure = () => {
  const fx = [150, 270, 440];
  return (
    <Figure
      h={236}
      caption="海绵结构：先把消息一块块“吸收”进状态，再从状态里“挤出”任意长度的输出；容量 c 那部分永不外露"
    >
      <Txt x={78} y={94} anchor="end" size={13}>
        速率 r
      </Txt>
      <Txt x={78} y={154} anchor="end" size={13}>
        容量 c
      </Txt>

      {/* 速率线 */}
      <Arrow x1={84} y1={90} x2={110} y2={90} />
      <Arrow x1={130} y1={90} x2={148} y2={90} />
      <Arrow x1={198} y1={90} x2={230} y2={90} />
      <Arrow x1={250} y1={90} x2={268} y2={90} />
      <Arrow x1={318} y1={90} x2={438} y2={90} />
      <Arrow x1={488} y1={90} x2={612} y2={90} dashed />
      {/* 容量线 */}
      <Arrow x1={84} y1={150} x2={148} y2={150} />
      <Arrow x1={198} y1={150} x2={268} y2={150} />
      <Arrow x1={318} y1={150} x2={438} y2={150} />
      <Arrow x1={488} y1={150} x2={612} y2={150} dashed />

      {fx.map((x) => (
        <Box key={x} x={x} y={66} w={46} h={108} tone="primary" title="f" size={17} />
      ))}

      {/* 吸收 */}
      {[120, 240].map((x, i) => (
        <React.Fragment key={x}>
          <Box x={x - 26} y={12} w={52} h={28} tone="data" title={`M${i + 1}`} size={13} />
          <Arrow x1={x} y1={42} x2={x} y2={79} />
          <Dot x={x} y={90} r={9} title="⊕" size={13} />
        </React.Fragment>
      ))}
      {/* 挤出 */}
      {[378, 550].map((x, i) => (
        <React.Fragment key={x}>
          <Arrow x1={x} y1={90} x2={x} y2={44} tone="hash" />
          <Box x={x - 26} y={12} w={52} h={28} tone="hash" title={`Z${i + 1}`} size={13} />
        </React.Fragment>
      ))}

      <G dashed>
        <line className="ck-stroke" x1={346} y1={52} x2={346} y2={196} />
      </G>
      <Txt x={200} y={218} bold>
        吸收 absorb
      </Txt>
      <Txt x={480} y={218} bold>
        挤出 squeeze
      </Txt>
    </Figure>
  );
};

/** Keccak 与 SHA-3 只差一个填充字节 */
export const KeccakPadFigure = () => (
  <Figure h={146} caption="同一个海绵、同一个置换函数，只差一个填充字节 —— 输出却完全不同">
    {[
      ['0x01 … 0x80', 'Keccak-256', '原始提案 · 以太坊在用'],
      ['0x06 … 0x80', 'SHA3-256', 'NIST 标准 FIPS 202'],
    ].map(([pad, name, sub], i) => {
      const y = 16 + i * 62;
      return (
        <React.Fragment key={name}>
          <Box x={24} y={y} w={130} h={44} tone="data" title="消息 M" />
          <Box x={158} y={y} w={150} h={44} tone="key" title={pad} sub="填充" mono size={13} />
          <Arrow x1={312} y1={y + 22} x2={384} y2={y + 22} label="海绵" />
          <Box x={388} y={y} w={228} h={44} tone="hash" title={name} sub={sub} />
        </React.Fragment>
      );
    })}
  </Figure>
);

/** BLAKE3 的树形结构 */
export const Blake3TreeFigure = () => {
  const cx = [95, 245, 395, 545];
  return (
    <Figure
      h={268}
      caption="BLAKE3：输入切成 1 KiB 的块，像 Merkle 树一样两两合并 —— 叶子互不依赖，可以多核 / SIMD 并行"
    >
      <Box x={265} y={16} w={110} h={46} tone="primary" title="根节点" />
      <Arrow x1={379} y1={39} x2={432} y2={39} />
      <Box
        x={436}
        y={16}
        w={188}
        h={46}
        tone="hash"
        title="摘要 / XOF"
        sub="默认 256 位，可任意加长"
      />

      <Box x={115} y={104} w={110} h={42} tone="plain" title="父节点" size={14} />
      <Box x={415} y={104} w={110} h={42} tone="plain" title="父节点" size={14} />
      <Arrow x1={190} y1={102} x2={296} y2={64} />
      <Arrow x1={450} y1={102} x2={344} y2={64} />

      {cx.map((x, i) => (
        <React.Fragment key={x}>
          <Box x={x - 55} y={190} w={110} h={46} tone="data" title={`块 ${i}`} sub="1 KiB" />
          <Arrow
            x1={x}
            y1={188}
            x2={i < 2 ? 170 + (i ? 20 : -20) : 470 + (i === 3 ? 20 : -20)}
            y2={148}
          />
        </React.Fragment>
      ))}
    </Figure>
  );
};

/** 比特币 HASH160 */
export const Hash160Figure = () => (
  <Figure h={104} caption="比特币地址里的 HASH160 = RIPEMD160( SHA256( 公钥 ) )">
    <Box x={16} y={24} w={96} h={46} tone="public" title="公钥" />
    <Arrow x1={116} y1={47} x2={150} y2={47} />
    <Box x={154} y={24} w={112} h={46} tone="primary" title="SHA-256" />
    <Arrow x1={270} y1={47} x2={304} y2={47} />
    <Box x={308} y={24} w={132} h={46} tone="primary" title="RIPEMD-160" />
    <Arrow x1={444} y1={47} x2={478} y2={47} />
    <Box x={482} y={24} w={142} h={46} tone="hash" title="20 字节" sub="再编码成地址" />
  </Figure>
);
