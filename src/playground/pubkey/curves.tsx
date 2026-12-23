import React from 'react';
import { Figure, Box, Arrow, Txt, Actor } from '../../kit';
import { OneWayFigure, SignFlowFigure } from './common';

/** 图解：X25519 密钥对 */
export const X25519KeyFigure = () => (
  <OneWayFigure
    left={{ title: '私钥 a', sub: '32 字节随机数', tone: 'secret', note: '🔒 自己保管，绝不外传' }}
    right={{ title: '公钥 A = a·G', sub: '32 字节', tone: 'public', note: '📢 可以发给任何人' }}
    fwd="标量乘：很快"
    back="反推 a：几乎不可能"
    caption="X25519 的密钥对：私钥是一个随机数，公钥是它与曲线基点 G 的「乘积」"
  />
);

/** 图解：ECDH —— 双方各自算出同一个共享密钥 */
export const EcdhFigure = () => (
  <Figure h={262} caption="各自用「自己的私钥 × 对方的公钥」，得到同一个点 —— 这就是共享密钥">
    <Actor x={110} y={28} r={17} emoji="👩" name="Alice" />
    <Actor x={530} y={28} r={17} emoji="👨" name="Bob" />
    <Box x={50} y={76} w={120} h={38} tone="secret" title="私钥 a" size={14} />
    <Box x={470} y={76} w={120} h={38} tone="secret" title="私钥 b" size={14} />
    <Arrow x1={110} y1={116} x2={110} y2={136} />
    <Arrow x1={530} y1={116} x2={530} y2={136} />
    <Box x={40} y={138} w={140} h={38} tone="public" title="公钥 A = a·G" size={14} />
    <Box x={460} y={138} w={140} h={38} tone="public" title="公钥 B = b·G" size={14} />

    <Txt x={320} y={120} muted size={12.5}>
      公钥走公开网络
    </Txt>
    <Txt x={320} y={138} muted size={12.5}>
      被看到也没关系
    </Txt>
    <Arrow x1={184} y1={160} x2={446} y2={218} tone="public" />
    <Arrow x1={456} y1={160} x2={194} y2={218} tone="public" />
    <Arrow x1={110} y1={178} x2={110} y2={200} />
    <Arrow x1={530} y1={178} x2={530} y2={200} />

    <Box x={30} y={202} w={160} h={44} tone="key" title="a·B" sub="共享密钥" size={14} />
    <Box x={450} y={202} w={160} h={44} tone="key" title="b·A" sub="共享密钥" size={14} />
    <Txt x={320} y={238} bold size={13.5}>
      a·B = b·A = ab·G
    </Txt>
    <Txt x={320} y={256} muted size={12}>
      再过一遍 HKDF 才用作加密密钥
    </Txt>
  </Figure>
);

/** 图解：secp256k1 从私钥到以太坊地址 */
export const Secp256k1Figure = () => (
  <Figure h={132} caption="区块链账户的由来：私钥 → 公钥 → 地址，每一步都只能正向计算">
    <Box x={14} y={24} w={132} h={52} tone="secret" title="私钥" sub="32 字节随机数" size={14} />
    <Arrow x1={149} y1={50} x2={181} y2={50} />
    <Box
      x={184}
      y={24}
      w={140}
      h={52}
      tone="public"
      title="公钥"
      sub="私钥 × G 得到的点"
      size={14}
    />
    <Arrow x1={327} y1={50} x2={355} y2={50} />
    <Box x={358} y={24} w={124} h={52} tone="hash" title="Keccak-256" sub="哈希 x ‖ y" size={14} />
    <Arrow x1={485} y1={50} x2={513} y2={50} />
    <Box x={516} y={24} w={110} h={52} tone="data" title="地址" sub="取后 20 字节" size={14} />
    <Txt x={320} y={108} muted size={12.5}>
      以太坊地址的算法；比特币则是 SHA-256 + RIPEMD-160 再做 Base58 / Bech32 编码
    </Txt>
  </Figure>
);

/** 图解：Ed25519 密钥对 */
export const Ed25519KeyFigure = () => (
  <OneWayFigure
    left={{
      title: '私钥（种子）',
      sub: '32 字节随机数',
      tone: 'secret',
      note: '🔒 用来签名，绝不外传',
    }}
    right={{ title: '公钥', sub: '32 字节', tone: 'public', note: '📢 用来验签，可以公开' }}
    fwd="SHA-512 + 标量乘"
    back="反推：几乎不可能"
    caption="Ed25519 的密钥很小：私钥、公钥各 32 字节，签名 64 字节"
  />
);

/** 图解：Ed25519 签名与验签 */
export const Ed25519SignFigure = () => (
  <SignFlowFigure
    steps={[
      { title: 'Ed25519 签名', sub: '私钥 + 消息，无需随机数', tone: 'secret', w: 250 },
      { title: '签名 S', sub: '64 字节', tone: 'hash', w: 120 },
    ]}
    verifyTitle="公钥验签"
    verifySub="32 字节公钥"
    caption="Ed25519 是确定性签名：同一私钥、同一消息，签名永远相同 —— 不怕随机数出问题"
  />
);

/** 图解：把 Ed25519 密钥换算成 X25519 再做密钥交换 */
export const EdToXFigure = () => (
  <Figure h={134} caption="Ed25519 与 X25519 用的是同一条曲线的两种写法，所以密钥可以互相换算">
    <Box
      x={16}
      y={24}
      w={170}
      h={54}
      tone="secret"
      title="Ed25519 密钥对"
      sub="本来用于签名"
      size={14}
    />
    <Arrow x1={189} y1={51} x2={249} y2={51} label="换算" />
    <Box
      x={252}
      y={24}
      w={170}
      h={54}
      tone="public"
      title="X25519 密钥对"
      sub="可以做密钥交换"
      size={14}
    />
    <Arrow x1={425} y1={51} x2={485} y2={51} label="ECDH" />
    <Box x={488} y={24} w={136} h={54} tone="key" title="共享密钥" sub="双方结果相同" size={14} />
    <Txt x={320} y={108} muted size={12.5}>
      Edwards 曲线（签名用） ⇄ Montgomery 曲线（交换用）：Curve25519 的两种坐标形式
    </Txt>
  </Figure>
);
