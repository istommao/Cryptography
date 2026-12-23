---
group:
  title: ED25519
  order: 0
order: 3
title: Ed25519 密钥对
---

# Ed25519 密钥对

> 现代数字签名的首选：密钥小、速度快、不容易用错。SSH 密钥、Signal、Solana、软件包签名都在用它。

<Status level="ok">新系统做签名，首选 Ed25519。</Status>

<Fig name="pubkey/ed25519-key"></Fig>

## 要点

- 属于 **EdDSA** 家族，基于 Curve25519 的 Edwards 形式，标准见 RFC 8032
- 私钥、公钥各 **32 字节**，签名 **64 字节**
- 安全强度约 128 位，与 RSA-3072 相当
- 只负责**签名**；密钥交换请用 [X25519](/playground/x25519)

## 在线生成

```tsx
import React from 'react';
import { Ed25519App } from 'cryptography';

export default () => <Ed25519App />;
```

## JavaScript 代码示例

```bash
yarn add @noble/ed25519
# or
npm install @noble/ed25519
```

```ts
// Common.js and ECMAScript Modules (ESM)
import * as ed from '@noble/ed25519';

const ByteArrayToHexString = (byteArray: Uint8Array) => {
  return Array.from(byteArray, function (byte) {
    return ('0' + (byte & 0xff).toString(16)).slice(-2);
  }).join('');
};

const GenerateEd25519KeyPair = async () => {
  let privateObj = ed.utils.randomPrivateKey();

  let pubkeyObj = await ed.getPublicKey(privateObj);

  let PrivateKey = ByteArrayToHexString(privateObj);
  let PublicKey = ByteArrayToHexString(pubkeyObj);
  return {
    PrivateKey,
    PublicKey,
  };
};
```

<!--
### Python CodeDemo

<embed src="../code/python/ed25519_python.md"></embed>
 -->

👉 下一步：用它 [签名与验签](/playground/ed25519/signature)。
