---
group:
  title: Hash
  order: 0
order: 3
title: SHA-2
---

# SHA-2

> 2001 年发布的一个**家族**：SHA-224 / 256 / 384 / 512。TLS 证书、比特币、软件签名 —— 今天互联网上绝大多数"指纹"都是 SHA-256。

<Status level="ok">至今没有实用攻击，是默认首选。拿不准用哪个，就用 SHA-256。</Status>

<Fig name="hash/merkle-damgard"></Fig>

## 家族成员

| 算法    | 输出   | 内部字长 | 轮数 | 适合             |
| ------- | ------ | -------- | ---- | ---------------- |
| SHA-256 | 256 位 | 32 位    | 64   | 通用默认         |
| SHA-384 | 384 位 | 64 位    | 80   | 高安全等级套件   |
| SHA-512 | 512 位 | 64 位    | 80   | 64 位 CPU 上更快 |
| SHA-224 | 224 位 | 32 位    | 64   | 很少使用         |

## 动手试

```tsx
import React from 'react';
import { SHA2App } from 'cryptography';

export default () => <SHA2App />;
```

## 常见坑

- **长度扩展**：`SHA256(key ‖ msg)` 不能当 MAC 用，请用 [HMAC](/playground/mac/hmac)
- **不要直接存口令**：SHA-256 太快，GPU 每秒能试上百亿次，请用 [Argon2id](/playground/kdf/argon2)
- **SHA-2 ≠ SHA-256**：SHA-2 是家族名，写文档时说清具体成员

## JavaScript 示例（浏览器原生 WebCrypto）

```js
const data = new TextEncoder().encode('hello world');
const digest = await crypto.subtle.digest('SHA-256', data);

[...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
// b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9
```

👉 下一步：结构完全不同的备份方案 [SHA-3](/playground/hash/sha3)。
