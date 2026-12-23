---
group:
  title: AES
  order: 0
order: 0
title: AES 加密与解密
---

# AES 加密与解密 Encrypt & Decrypt

> 选好模式（首选 GCM），准备好密钥和一个**不重复的 IV**，就可以加密了。

<Status level="ok">默认用 AES-GCM：自带防篡改，解密失败就说明数据被动过。</Status>

<Fig name="symmetric/aes-gcm-packet"></Fig>

## 在线加解密

```tsx
import React from 'react';
import { AesEncryptionApp } from 'cryptography';

export default () => <AesEncryptionApp />;
```

## 使用须知

- **IV 每次都换**：GCM 用 12 字节，CBC / CTR 用 16 字节；它不用保密，和密文一起保存即可
- **密文是 Base64**：GCM 的输出末尾 16 字节是认证标签
- **CBC / CTR 没有认证**：仅用于兼容旧系统，原因见 [分组模式](/playground/symmetric/modes)

```js
// 浏览器 WebCrypto：AES-256-GCM
const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, [
  'encrypt',
  'decrypt',
]);
const iv = crypto.getRandomValues(new Uint8Array(12)); // 每次都换新的
const data = new TextEncoder().encode('hello');

const params = { name: 'AES-GCM', iv };
const sealed = await crypto.subtle.encrypt(params, key, data);
const opened = await crypto.subtle.decrypt(params, key, sealed);
```

👉 下一步：为什么模式这么重要？看 [分组模式 ECB / CBC / CTR / GCM](/playground/symmetric/modes)。
