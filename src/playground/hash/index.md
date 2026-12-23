---
group:
  title: Hash
  order: 0
order: 3
title: MD5
---

# MD5

> 1991 年由 Rivest 设计，输出 128 位。曾经无处不在，如今是"**已被攻破的哈希**"的代名词。

<Status level="bad">2004 年王小云团队找到碰撞，如今普通电脑几秒就能造出一对 —— 任何安全场景都不要再用。</Status>

<Fig name="hash/merkle-damgard"></Fig>

## 要点

- **输出**：128 位（32 个十六进制字符）
- **结构**：Merkle–Damgård，每块 512 位、64 步运算
- **翻车史**：2004 碰撞 → 2008 伪造 CA 证书 → 2012 Flame 病毒伪造微软签名
- **还能干嘛**：只剩"非对抗"场景，比如检测文件意外损坏

## 动手试

```tsx
import React from 'react';
import { MD5App } from 'cryptography';

export default () => <MD5App />;
```

## 该换成什么

| 原来的用途      | 现在用                                                         |
| --------------- | -------------------------------------------------------------- |
| 文件 / 数据指纹 | SHA-256、BLAKE3                                                |
| 存口令          | [Argon2id](/playground/kdf/argon2)（千万别用 `md5(password)`） |
| 签名、证书      | SHA-256 及以上                                                 |

## JavaScript 示例

```bash
npm install crypto-js
```

```js
import CryptoJS from 'crypto-js';

CryptoJS.MD5('hello world').toString();
// 5eb63bbbe01eeed093cb22bb8f5acdc3
```

👉 下一步：MD5 的继任者 [SHA-1](/playground/hash/sha1)，同样已经倒下。
