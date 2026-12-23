---
group:
  title: SM Crypto
  order: 0
order: 3
title: SM2
---

# SM2 国密椭圆曲线公钥算法

> 中国的椭圆曲线公钥标准（GB/T 32918）：一条 256 位曲线，签名、密钥交换、公钥加密三件事全包。

<Status level="ok" label="合规场景首选">国内金融、政务等要求"商用密码"的系统必须使用；安全强度与 P-256 相当。</Status>

<Fig name="gm/family-sm2"></Fig>

## 要点

- 256 位素数域椭圆曲线，安全强度约 128 位
- **签名**对应 ECDSA，**密钥交换**对应 ECDH，另外自带**公钥加密**
- 签名时配合 SM3 哈希，并把签名者身份标识一起算进去
- 已进入国际标准：SM2 签名收录于 ISO/IEC 14888-3

## 在线演示：密钥生成与公钥加密

```tsx
import React from 'react';
import { SM2App } from 'cryptography';

export default () => <SM2App />;
```

> 在线演示基于 [gm-crypto](https://github.com/byte-fe/gm-crypto)：纯 JavaScript 实现的国密算法库，支持 Node.js 与浏览器。

👉 下一步：国密哈希 [SM3](/playground/sm3)。
