---
group:
  title: X25519
  order: 0
order: 3
title: X25519 密钥对
---

# X25519 密钥对

> 今天最常用的密钥交换算法：TLS 1.3、SSH、Signal、WireGuard 的默认选择。第一步，先生成一对密钥。

<Status level="ok">现代密钥交换的首选；浏览器已默认把它与后量子的 ML-KEM 组合成 X25519MLKEM768 混合方案。</Status>

<Fig name="pubkey/x25519-key"></Fig>

## 要点

- 基于 **Curve25519** 曲线（2006 年，Daniel J. Bernstein），标准见 RFC 7748
- 私钥、公钥都只有 **32 字节**
- 任意 32 字节随机数都能当私钥，实现简单、不易写错
- 只负责**密钥交换**；要签名请用同一条曲线上的 [Ed25519](/playground/ed25519)

## 在线生成

```tsx
import React from 'react';
import { X25519App } from 'cryptography';

export default () => <X25519App />;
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

const GenerateX25519KeyPair = async (exportType: string) => {
  let privateObj = ed.utils.randomPrivateKey();

  let pubkeyObj = ed.curve25519.scalarMultBase(privateObj);

  let PrivateKey = '',
    PublicKey = '';

  if (exportType == 'base64') {
    PrivateKey = Uint8ToBase64String(privateObj);
    PublicKey = Uint8ToBase64String(pubkeyObj);
  } else if ((exportType = 'hex')) {
    // PrivateKey = ByteArrayToHexString(privateObj);
    PrivateKey = ed.utils.bytesToHex(privateObj);
    PublicKey = ed.utils.bytesToHex(pubkeyObj);
  }

  return {
    PrivateKey,
    PublicKey,
  };
};
```

👉 下一步：用两对密钥算出 [共享密钥](/playground/x25519/sharekey)。
