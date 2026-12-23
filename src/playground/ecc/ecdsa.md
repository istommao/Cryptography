---
title: ECDSA 签名
---

# ECDSA 椭圆曲线数字签名

> 用椭圆曲线做签名：64 字节的签名，就有相当于 RSA-3072 的强度。HTTPS 证书、比特币交易、JWT 的 ES256 都是它。

<Status level="warn" label="可用，但有坑">算法本身安全，但每次签名的随机数 k 一旦出错，私钥直接泄露。新系统优先选 Ed25519。</Status>

<Fig name="pubkey/ecdsa"></Fig>

## 要点

- **私钥** `d` 是一个数，**公钥** `Q = d·G` 是曲线上的点
- **签名**是一对数 `(r, s)`，P-256 下共 64 字节
- 每次签名都要一个**全新的随机数** `k`
- 验签只需要公钥、消息和 `(r, s)`

<Tool name="pubkey/ecdsa"></Tool>

## 最著名的坑：k 不能重复

| 事件                  | 发生了什么                                         |
| --------------------- | -------------------------------------------------- |
| 2010 年 PS3           | 索尼给所有固件签名时用了同一个 `k`，私钥被直接算出 |
| 2013 年安卓比特币钱包 | 随机数发生器有缺陷，`k` 重复，用户资产被盗         |

对策：

- 用 **RFC 6979** 确定性 `k`（由私钥和消息算出，不依赖随机数发生器）
- 或者直接换成从设计上就没有这个问题的 [Ed25519](/playground/ed25519)

```ts
const sig = await crypto.subtle.sign(
  { name: 'ECDSA', hash: 'SHA-256' },
  privateKey,
  new TextEncoder().encode('hello'),
); // 64 字节：r ‖ s
```

👉 下一步：区块链用的曲线 [secp256k1](/playground/secp)。
