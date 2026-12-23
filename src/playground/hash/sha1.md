---
group:
  title: Hash
  order: 0
order: 3
title: SHA-1
---

# SHA-1

> 1995 年由 NSA 设计，输出 160 位。接替 MD5 当了二十年主力，直到 2017 年被 Google 用两份"指纹相同的 PDF"正式宣告死亡。

<Status level="bad">碰撞攻击已实用化，NIST 计划在 2030 年底前全面停用 —— 新系统一律不用。</Status>

<Fig name="hash/merkle-damgard"></Fig>

## 要点

- **输出**：160 位（40 个十六进制字符）
- **结构**：和 MD5 同属 Merkle–Damgård，80 步运算
- **翻车史**：2005 理论攻击 → 2017 SHAttered 首个真实碰撞 → 2020 选择前缀碰撞
- **遗留**：Git 的对象 ID、老证书、HMAC-SHA1（TOTP 仍在用，HMAC 构造暂未受碰撞影响）

## 动手试

```tsx
import React from 'react';
import { SHA1App } from 'cryptography';

export default () => <SHA1App />;
```

## 现状与建议

| 场景           | 建议                                  |
| -------------- | ------------------------------------- |
| 数字签名、证书 | ⛔ 禁用，浏览器早已拒绝 SHA-1 证书    |
| 文件指纹、去重 | 换 SHA-256 或 BLAKE3                  |
| HMAC-SHA1      | ⚠️ 暂时安全，但新设计请用 HMAC-SHA256 |

## JavaScript 示例

```bash
npm install crypto-js
```

```js
import CryptoJS from 'crypto-js';

CryptoJS.SHA1('hello world').toString();
// 2aae6c35c94fcfb415dbe95f408b9ce91ee846ed
```

👉 下一步：今天真正在扛大梁的 [SHA-2](/playground/hash/sha2)。
