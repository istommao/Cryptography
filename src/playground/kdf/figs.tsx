import React from 'react';
import { Figure, Box, Arrow, Txt, G, Tone } from '../../kit';

/** 口令存储的四级演进 */
export const PasswordEvolutionFigure = () => {
  const rows: [string, Tone, string, string, Tone][] = [
    ['① 明文', 'secret', 'hunter2', '拖库 = 全部泄露', 'secret'],
    ['② 哈希', 'secret', 'SHA256(口令)', '彩虹表一查就中', 'secret'],
    ['③ 加盐哈希', 'key', 'salt, SHA256(salt ‖ 口令)', 'GPU 每秒猜上百亿次', 'key'],
    ['④ 加盐 + 慢哈希', 'public', 'Argon2id(口令, salt, 代价)', '每猜一次都很贵 ✅', 'public'],
  ];
  return (
    <Figure h={306} caption="四级台阶：每升一级，就多挡住一类攻击。今天的及格线是第 ④ 级">
      <Txt x={84} y={22} muted size={12.5}>
        做法
      </Txt>
      <Txt x={300} y={22} muted size={12.5}>
        数据库里存的是
      </Txt>
      <Txt x={530} y={22} muted size={12.5}>
        攻击者拿到库之后
      </Txt>
      {rows.map(([name, t1, store, result, t2], i) => {
        const y = 34 + i * 68;
        return (
          <React.Fragment key={name}>
            <Box x={14} y={y} w={140} h={46} tone={t1} title={name} size={14} />
            <Arrow x1={158} y1={y + 23} x2={176} y2={y + 23} />
            <Box x={180} y={y} w={240} h={46} tone="plain" title={store} mono size={13} />
            <Arrow x1={424} y1={y + 23} x2={442} y2={y + 23} />
            <Box x={446} y={y} w={180} h={46} tone={t2} title={result} size={14} />
            {i < 3 && <Arrow x1={84} y1={y + 48} x2={84} y2={y + 66} />}
          </React.Fragment>
        );
      })}
    </Figure>
  );
};

/** PBKDF2：把 HMAC 重复 c 次 */
export const Pbkdf2Figure = () => (
  <Figure
    h={140}
    caption="PBKDF2：把 HMAC 串起来重复 c 次 —— 用户登录多等几十毫秒，攻击者每猜一次也要多花 c 倍"
  >
    <Box x={14} y={26} w={116} h={46} tone="data" title="口令 + 盐" />
    <Arrow x1={134} y1={49} x2={156} y2={49} />
    <Box x={160} y={26} w={72} h={46} tone="primary" title="HMAC" size={14} />
    <Arrow x1={236} y1={49} x2={258} y2={49} />
    <Box x={262} y={26} w={72} h={46} tone="primary" title="HMAC" size={14} />
    <Arrow x1={338} y1={49} x2={404} y2={49} label="· · ·" dashed />
    <Box x={408} y={26} w={72} h={46} tone="primary" title="HMAC" size={14} />
    <Arrow x1={484} y1={49} x2={506} y2={49} />
    <Box x={510} y={26} w={116} h={46} tone="key" title="派生密钥" />
    <G>
      <path className="ck-stroke" d="M160,84 v8 h320 v-8" />
    </G>
    <Txt x={320} y={114} size={13}>
      迭代 c 次（OWASP 建议：SHA-256 至少 600,000 次）
    </Txt>
  </Figure>
);

/** bcrypt 字符串结构 */
export const BcryptFigure = () => (
  <Figure h={116} caption="一条 bcrypt 记录自带算法版本、代价和盐 —— 校验时不需要额外的字段">
    <Box x={14} y={22} w={64} h={40} tone="plain" title="$2a$" mono size={14} />
    <Box x={82} y={22} w={56} h={40} tone="key" title="10$" mono size={14} />
    <Box x={142} y={22} w={206} h={40} tone="data" title="E.YeC8RTfrJIeCXVOEY6yu" mono size={13} />
    <Box
      x={352}
      y={22}
      w={274}
      h={40}
      tone="hash"
      title="rMgnUKKQriWJVO9Ja5V4N3JmRiMGAzK"
      mono
      size={13}
    />
    <Txt x={46} y={84} size={12.5} bold>
      版本
    </Txt>
    <Txt x={110} y={84} size={12.5} bold tone="key">
      代价
    </Txt>
    <Txt x={110} y={102} size={12} muted>
      2¹⁰ 轮
    </Txt>
    <Txt x={245} y={84} size={12.5} bold tone="data">
      盐 salt
    </Txt>
    <Txt x={245} y={102} size={12} muted>
      16 字节 → 22 个字符
    </Txt>
    <Txt x={489} y={84} size={12.5} bold tone="hash">
      哈希值
    </Txt>
    <Txt x={489} y={102} size={12} muted>
      23 字节 → 31 个字符
    </Txt>
  </Figure>
);

/** scrypt：内存困难 */
export const MemoryHardFigure = () => {
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 10; c++) {
      cells.push(
        <rect
          key={`${r}-${c}`}
          className="ck-shape"
          x={30 + c * 27}
          y={58 + r * 27}
          width={21}
          height={21}
          rx={4}
        />,
      );
    }
  }
  return (
    <Figure
      h={226}
      caption="内存困难（memory-hard）：每猜一次口令都要占一大块内存，GPU / ASIC 的“海量并行”优势就没了"
    >
      <Txt x={165} y={30} bold>
        PBKDF2：只吃算力
      </Txt>
      <Box x={16} y={44} w={298} h={126} tone="muted" dashed />
      <G tone="secret">{cells}</G>
      <Txt x={165} y={194} size={12.5} muted>
        一块 GPU 同时猜成千上万个口令
      </Txt>

      <Txt x={475} y={30} bold>
        scrypt：还吃内存
      </Txt>
      <Box x={326} y={44} w={298} h={126} tone="muted" dashed />
      <Box x={342} y={58} w={128} h={98} tone="data" title="128 MiB" sub="1 次猜测" />
      <Box x={480} y={58} w={128} h={98} tone="data" title="128 MiB" sub="1 次猜测" />
      <Txt x={475} y={194} size={12.5} muted>
        显存 / 芯片面积成了瓶颈，并行不起来
      </Txt>
    </Figure>
  );
};

/** Argon2：内存矩阵 + 三个变体 */
export const Argon2Figure = () => {
  const cols = 11;
  const rows = 4;
  const cw = 30;
  const ch = 28;
  const x0 = 20;
  const y0 = 46;
  const cur = { r: 1, c: 7 };
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const done = c < cur.c || (c === cur.c && r < cur.r);
      const isCur = r === cur.r && c === cur.c;
      cells.push(
        <G key={`${r}-${c}`} tone={isCur ? 'key' : done ? 'data' : 'muted'}>
          <rect
            className="ck-shape"
            x={x0 + c * cw}
            y={y0 + r * ch}
            width={cw - 5}
            height={ch - 5}
            rx={4}
          />
        </G>,
      );
    }
  }
  const cxp = x0 + cur.c * cw + (cw - 5) / 2;
  const cyp = y0 + cur.r * ch + (ch - 5) / 2;
  return (
    <Figure
      h={218}
      caption="Argon2：把 m 大小的内存切成块，逐块填满、反复 t 遍；新块（黄色）= 前一块 + 一块“随机挑中”的旧块"
    >
      <Txt x={x0} y={30} anchor="start" bold>
        内存 m（p 条并行通道）
      </Txt>
      {cells}
      <Arrow
        x1={x0 + 2 * cw + 12}
        y1={y0 + 3 * ch + 4}
        x2={cxp - 6}
        y2={cyp + 10}
        tone="key"
        bend={-14}
      />
      <Arrow
        x1={x0 + 0}
        y1={y0 + rows * ch + 16}
        x2={x0 + cols * cw - 5}
        y2={y0 + rows * ch + 16}
        label="填完一遍，再来一遍 —— 共 t 遍"
        dy={18}
      />

      <Box
        x={372}
        y={22}
        w={254}
        h={50}
        tone="plain"
        title="Argon2d"
        sub="选块依赖数据 · 抗 GPU 最强"
        size={14}
      />
      <Box
        x={372}
        y={82}
        w={254}
        h={50}
        tone="plain"
        title="Argon2i"
        sub="选块与口令无关 · 抗侧信道"
        size={14}
      />
      <Box
        x={372}
        y={142}
        w={254}
        h={50}
        tone="public"
        title="Argon2id ✅"
        sub="开头用 i，其余用 d · 默认首选"
        size={14}
      />
    </Figure>
  );
};

/** HKDF：先提取、再扩展 */
export const HkdfFigure = () => (
  <Figure
    h={206}
    caption="HKDF 两步走：Extract 把“不够均匀”的密钥材料浓缩成 PRK，Expand 再按不同 info 扩展出多把互不相关的子密钥"
  >
    <Box x={14} y={22} w={132} h={48} tone="secret" title="IKM" sub="如 DH 共享秘密" />
    <Box x={14} y={96} w={132} h={48} tone="plain" title="salt" sub="可选，可公开" />
    <Arrow x1={150} y1={50} x2={182} y2={72} />
    <Arrow x1={150} y1={116} x2={182} y2={96} />
    <Box x={186} y={56} w={92} h={56} tone="primary" title="Extract" sub="提取" />
    <Arrow x1={282} y1={84} x2={304} y2={84} />
    <Box x={308} y={60} w={86} h={48} tone="key" title="PRK" sub="伪随机密钥" />
    <Arrow x1={398} y1={84} x2={420} y2={84} />
    <Box x={424} y={56} w={92} h={56} tone="primary" title="Expand" sub="扩展" />
    <Box x={424} y={146} w={92} h={44} tone="plain" title="info" sub="用途标签" />
    <Arrow x1={470} y1={144} x2={470} y2={116} />
    <Arrow x1={520} y1={72} x2={544} y2={40} />
    <Arrow x1={520} y1={84} x2={544} y2={84} />
    <Arrow x1={520} y1={96} x2={544} y2={128} />
    <Box x={548} y={20} w={80} h={38} tone="key" title="加密密钥" size={13} />
    <Box x={548} y={65} w={80} h={38} tone="key" title="MAC 密钥" size={13} />
    <Box x={548} y={110} w={80} h={38} tone="key" title="IV / 其他" size={13} />
  </Figure>
);
