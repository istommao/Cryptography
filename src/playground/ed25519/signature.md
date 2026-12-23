---
group:
  title: ED25519
  order: 0
order: 3
title: Ed25519 签名与验签
---

# Ed25519 签名与验签

> 私钥签名、公钥验签。和 ECDSA 最大的不同：它**不需要随机数**，从设计上就避开了"随机数重复导致私钥泄露"的大坑。

<Status level="ok">签名首选；FIPS 186-5 已将其纳入美国联邦标准。</Status>

<Fig name="pubkey/ed25519-sign"></Fig>

## 和 ECDSA 比一比

|                  | ECDSA                | Ed25519                    |
| ---------------- | -------------------- | -------------------------- |
| 每次签名的随机数 | 需要，出错即泄露私钥 | 不需要（由私钥和消息算出） |
| 同一消息签两次   | 结果不同             | 结果相同                   |
| 速度             | 较快                 | 更快                       |
| 实现难度         | 坑多                 | 简单，容易写成恒定时间     |

## 在线演示

```tsx
import React from 'react';
import { Ed25519SignatureApp } from 'cryptography';

export default () => <Ed25519SignatureApp />;
```

## JavaScript 代码示例

```ts
import * as ed from '@noble/ed25519';

declare type Hex = Uint8Array | string;

const Ed25519Sign = async (privateKey: Hex, message: Uint8Array) => {
  const signature = await ed.sign(message, privateKey);
  return signature;
};

const Ed25519Verify = async (pubKey: Hex, signature: Hex, message: Hex) => {
  const isValid = await ed.verify(signature, message, pubKey);
  return isValid;
};

const sigBytes = await Ed25519Sign(privatekey, new TextEncoder().encode('Hello'));

const isValid = await Ed25519Verify(pubKey, sigBytes, new TextEncoder().encode('Hello'));
```

👉 下一步：[把 Ed25519 密钥换算成 X25519 做密钥交换](/playground/ed25519/sharekey)。
