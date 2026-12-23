---
group:
  title: ED25519
  order: 0
order: 3
title: Ed25519 转 X25519
---

# Ed25519 转 X25519 共享密钥

> 手里只有 Ed25519 签名密钥，也想做密钥交换？两者其实是同一条曲线，可以把密钥**换算**成 X25519 再做 ECDH。

<Status level="warn" label="可行，但要谨慎">一般建议签名和密钥交换各用一把独立的密钥；确实需要复用时，再用这种换算。</Status>

<Fig name="pubkey/ed-to-x"></Fig>

## 要点

- Ed25519 用 Curve25519 的 **Edwards** 形式，X25519 用 **Montgomery** 形式，两者可互相换算
- 换算后照常做 ECDH：`自己的私钥 × 对方的公钥`
- libsodium、age 等工具都提供了这种换算（比如用 SSH 的 Ed25519 公钥来加密文件）
- 得到的共享密钥同样要先过 [HKDF](/playground/hkdf) 再使用

## 在线演示

先生成两对 Ed25519 密钥，再点 Get ShareKey：

```tsx
import React from 'react';
import { Ed25519ShareKeyApp } from 'cryptography';

export default () => <Ed25519ShareKeyApp />;
```

## JavaScript 代码示例

```ts
import * as ed from '@noble/ed25519';

// 输入的是 Ed25519 密钥，内部先换算成 X25519 再做 ECDH
const sharedA = await ed.getSharedSecret(privA, pubB);
const sharedB = await ed.getSharedSecret(privB, pubA);
// sharedA 与 sharedB 完全相同（32 字节）
```

👉 下一步：中国的国密公钥算法 [SM2](/playground/sm2)。
