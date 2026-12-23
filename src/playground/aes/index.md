---
group:
  title: AES
  order: 0
order: 0
title: AES 生成密钥
---

# AES 生成密钥 Generate Key

> AES 的密钥没有任何结构，就是一串**随机字节**。关键在于它必须来自密码学安全的随机数生成器，而不是 `Math.random()`。

<Status level="ok">推荐 256 位密钥；浏览器里直接用 WebCrypto 的 generateKey。</Status>

<Fig name="symmetric/aes-key"></Fig>

## 要点

- 128 位已经足够安全；256 位余量更大，也能抵御量子计算机的 Grover 搜索
- 密钥不要硬编码在代码里，也不要拿口令直接当密钥 → 用 [KDF](/playground/kdf/password) 派生
- 下面选的 GCM / CTR / CBC 是 [分组模式](/playground/symmetric/modes)，密钥本身都一样

## 在线生成

```tsx
import React from 'react';
import { AESApp } from 'cryptography';

export default () => <AESApp />;
```

## 代码示例（WebCrypto）

```ts
const ByteArrayToHexString = (byteArray: Uint8Array) => {
  return Array.from(byteArray, function (byte) {
    return ('0' + (byte & 0xff).toString(16)).slice(-2);
  }).join('');
};

const exportCryptoKey = async (key: CryptoKey) => {
  const exported = await window.crypto.subtle.exportKey('raw', key);
  const exportedKeyBuffer = new Uint8Array(exported);

  return exportedKeyBuffer;
};

const GenerateAESKey = async (AesName: string, keySize: number) => {
  let key = await window.crypto.subtle.generateKey(
    {
      name: AesName,
      length: keySize,
    },
    true,
    ['encrypt', 'decrypt'],
  );

  const byteKey = await exportCryptoKey(key);

  return ByteArrayToHexString(byteKey);
};
```

👉 下一步：用这把密钥 [加密与解密](/playground/aes/encryption)。
