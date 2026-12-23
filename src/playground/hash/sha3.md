---
group:
  title: Hash
  order: 0
order: 3
title: SHA-3
---

# SHA-3

> 2012 年 Keccak 在 NIST 的公开竞赛中胜出，2015 年成为 SHA-3 标准。它不是来取代 SHA-2 的，而是一个**结构完全不同的备胎**。

<Status level="ok">安全、标准化，且天然免疫长度扩展攻击；速度在纯软件上略逊于 SHA-2。</Status>

<Fig name="hash/sponge"></Fig>

## 要点

- **海绵结构**：1600 位状态 = 速率 `r` + 容量 `c`，每次置换 24 轮
- **固定输出**：SHA3-224 / 256 / 384 / 512
- **可变输出（XOF）**：SHAKE128 / SHAKE256，想挤多长就挤多长
- **没有长度扩展**：容量部分从不输出，攻击者拿不到完整状态
- **后量子算法的地基**：ML-KEM、ML-DSA 内部大量使用 SHAKE

## 动手试

```tsx
import React from 'react';
import { SHA3App } from 'cryptography';

export default () => <SHA3App />;
```

## SHA-2 还是 SHA-3？

|          | SHA-2                | SHA-3                       |
| -------- | -------------------- | --------------------------- |
| 结构     | Merkle–Damgård       | 海绵                        |
| 长度扩展 | 受影响               | 免疫                        |
| 软件速度 | 更快（且有硬件指令） | 稍慢                        |
| 建议     | 默认选择             | 需要 XOF 或想要结构多样性时 |

## JavaScript 示例

```bash
npm install js-sha3
```

```js
import { sha3_256, shake256 } from 'js-sha3';

sha3_256('hello world');
// 644bcc7e564373040999aac89e7622f3ca71fba1d972fd94a31c3bfbf24e3938
shake256('hello world', 128); // 指定输出 128 位
```

👉 下一步：只差一个填充字节的"孪生兄弟" [Keccak](/playground/hash/keccak)。
