---
group:
  title: SM Crypto
  order: 0
order: 3
title: SM3
---

# SM3 国密哈希算法

> 中国的哈希标准（GB/T 32905）：任意长度的输入，输出 256 位摘要 —— 可以理解为国密版的 SHA-256。

<Status level="ok" label="合规场景首选">至今没有已知的有效攻击；与 SM2 签名、SM4 加密配套使用。</Status>

<Fig name="gm/family-sm3"></Fig>

## 要点

- 输出 **256 位**（32 字节），分组 512 位，共 64 轮
- 结构与 SHA-256 同属 Merkle–Damgård，设计更复杂一些
- 用途：数字签名前的摘要、HMAC-SM3、完整性校验
- 已收录于 ISO/IEC 10118-3

## 在线演示

```tsx
import React from 'react';
import { SM3App } from 'cryptography';

export default () => <SM3App />;
```

> 在线演示基于 [gm-crypto](https://github.com/byte-fe/gm-crypto)：纯 JavaScript 实现的国密算法库，支持 Node.js 与浏览器。

👉 下一步：国密分组密码 [SM4](/playground/sm4)。
