---
group:
  title: X25519
  order: 0
order: 3
title: X25519 共享密钥
---

# X25519 共享密钥（ECDH）

> 把 Diffie-Hellman 搬到椭圆曲线上：双方只交换公钥，就能各自算出同一个 32 字节的共享密钥。

<Status level="ok">TLS 1.3、Signal、WireGuard 每次建立连接都在做这件事。</Status>

<Fig name="pubkey/ecdh"></Fig>

## 要点

- **Alice**：自己的私钥 `a` × Bob 的公钥 `B`
- **Bob**：自己的私钥 `b` × Alice 的公钥 `A`
- 两边结果相同：`a·B = b·A`
- 共享密钥不要直接拿来加密，先过一遍 [HKDF](/playground/hkdf) 派生出会话密钥
- 它不验证对方身份 —— 防中间人还得靠签名或证书

## 在线演示

先生成两对密钥，再点 Get ShareKey：

```tsx
import React from 'react';
import { X25519ShareKeyApp } from 'cryptography';

export default () => <X25519ShareKeyApp />;
```

## JavaScript 代码示例

```bash
npm install @noble/ed25519
```

```ts
import * as ed from '@noble/ed25519';

// 双方各自生成密钥对
const privA = ed.utils.randomPrivateKey();
const pubA = ed.curve25519.scalarMultBase(privA);
const privB = ed.utils.randomPrivateKey();
const pubB = ed.curve25519.scalarMultBase(privB);

// 各自用"自己的私钥 × 对方的公钥"
const sharedA = ed.curve25519.scalarMult(privA, pubB);
const sharedB = ed.curve25519.scalarMult(privB, pubA);
// sharedA 与 sharedB 完全相同（32 字节）
```

👉 下一步：公钥密码的另一位元老 —— [RSA 原理](/playground/rsa/how)。
