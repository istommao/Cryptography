---
group:
  title: RSA
title: RSA 密钥对
order: 2
---

# RSA 密钥对

> 生成一对真正的 RSA 密钥：浏览器会找出两个上千位的大素数，相乘得到公钥里的 `n`。

<Status level="warn" label="仍在广泛使用">至少 2048 位，长期保密用 3072 位以上；新系统更推荐 Ed25519 / X25519。</Status>

<Fig name="pubkey/rsa-key"></Fig>

## 密钥长度怎么选

| 长度    | 安全强度  | 建议           |
| ------- | --------- | -------------- |
| 1024 位 | 约 80 位  | ⛔ 已不安全    |
| 2048 位 | 112 位    | 当前最低要求   |
| 3072 位 | 128 位    | 长期保密推荐   |
| 4096 位 | 约 140 位 | 更慢，收益有限 |

- 公钥指数 `e` 几乎总是 **65537**
- 导出格式：私钥 PKCS#8、公钥 SPKI（再包一层 Base64 就是 PEM）

## 在线生成

```tsx
import React from 'react';
import { RsaApp } from 'cryptography';

export default () => <RsaApp />;
```

## JavaScript 代码示例（WebCrypto）

```ts
const GetRSAPEMData = (buffer: any) => {
  let binary = '';
  let bytes = new Uint8Array(buffer);
  let len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  let base64 = window.btoa(binary);
  let text = base64.replace(/[^\x00-\xff]/g, '$&\x01').replace(/.{64}\x01?/g, '$&\n');

  return text;
};

const GenerateRsaKeyPair = async () => {
  let algorithmOps = {
    name: 'RSA-OAEP',
    modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]),
    hash: 'SHA-512',
  };

  const key = await window.crypto.subtle.generateKey(
    algorithmOps,
    true, //whether the key is extractable (i.e. can be used in exportKey)
    ['encrypt', 'decrypt'],
  );

  const prvKeyData = await window.crypto.subtle.exportKey('pkcs8', key.privateKey);
  const privateKey = GetRSAPEMData(prvKeyData);

  const pubKeyData = await window.crypto.subtle.exportKey('spki', key.publicKey);
  var publicKey = GetRSAPEMData(pubKeyData);

  return { privateKey, publicKey };
};
```

👉 下一步：用这对密钥做 [RSA-OAEP 加解密](/playground/rsa/encryption)。
