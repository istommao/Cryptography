---
group:
  title: Secp
  order: 0
order: 3
title: secp256k1 密钥与签名
---

# secp256k1 密钥与签名

> 比特币和以太坊选中的那条曲线：`y² = x³ + 7`。你的钱包地址、每一笔转账的签名，都从这里来。

<Status level="ok" label="区块链标配">安全强度约 128 位；区块链之外的场景更常用 P-256 或 Ed25519。</Status>

<Fig name="pubkey/secp256k1"></Fig>

## 要点

- **私钥**：32 字节随机数 —— 谁拿到它，谁就拥有这个账户
- **公钥**：`私钥 × G`，压缩格式 33 字节，未压缩 65 字节
- **地址**：公钥哈希后截取的一小段
- **签名**：ECDSA（比特币 Taproot 之后也支持 Schnorr）

## 生成密钥与以太坊地址

```tsx
import React from 'react';
import { Secp256k1App } from 'cryptography';

export default () => <Secp256k1App />;
```

## 签名与验签

<Tool name="pubkey/secp256k1-sign"></Tool>

## JavaScript 代码示例

```bash
yarn add @noble/secp256k1
# or
npm install @noble/secp256k1
```

```ts
// Common.js and ECMAScript Modules (ESM)
import * as secp from '@noble/secp256k1';
// If you're using single file, use global variable instead: `window.nobleSecp256k1`

// Supports both async and sync methods, see docs
(async () => {
  // keys, messages & other inputs can be Uint8Arrays or hex strings
  // Uint8Array.from([0xde, 0xad, 0xbe, 0xef]) === 'deadbeef'
  const privKey = secp.utils.randomPrivateKey();
  const pubKey = secp.getPublicKey(privKey);
  const msgHash = await secp.utils.sha256(new TextEncoder().encode('hello world'));
  const signature = await secp.sign(msgHash, privKey);
  const isValid = secp.verify(signature, msgHash, pubKey);

  // Schnorr signatures
  const rpub = secp.schnorr.getPublicKey(privKey);
  const rsignature = await secp.schnorr.sign(msgHash, privKey);
  const risValid = await secp.schnorr.verify(rsignature, msgHash, rpub);
})();
```

👉 下一步：更现代的签名算法 [Ed25519](/playground/ed25519)。
