---
group:
  title: Hash
  order: 0
order: 3
title: Keccak
---

# Keccak

> Keccak 是 SHA-3 的"原始提案"。NIST 定稿时改了一个填充字节，于是世界上有了两个长得几乎一样、结果却不同的算法 —— 以太坊用的是**改之前**的那个。

<Status level="warn" label="注意区分">Keccak-256 ≠ SHA3-256。在以太坊生态里说的"sha3"，其实都是 Keccak-256。</Status>

<Fig name="hash/keccak-pad"></Fig>

## 要点

- **同根同源**：海绵结构、置换函数、安全性都与 [SHA-3](/playground/hash/sha3) 相同
- **唯一区别**：填充的域分隔字节，Keccak 是 `0x01`，SHA-3 是 `0x06`
- **谁在用**：以太坊的地址、交易哈希、Solidity 的 `keccak256()`
- **安全性**：与 SHA-3 等价，只是"非标准"

## 动手试

```tsx
import React from 'react';
import { KeccakApp } from 'cryptography';

export default () => <KeccakApp />;
```

## 对比一下

| 输入 `""`（空串） | 结果前 8 位 |
| ----------------- | ----------- |
| Keccak-256        | `c5d24601…` |
| SHA3-256          | `a7ffc6f8…` |

> 调库时看清名字：很多库的 `sha3` 模块同时提供 `keccak256` 和 `sha3_256`，用错了地址就对不上。

## JavaScript 示例

```bash
npm install @noble/hashes
```

```js
import { keccak_256, sha3_256 } from '@noble/hashes/sha3';
import { bytesToHex } from '@noble/hashes/utils';

bytesToHex(keccak_256('')); // c5d2460186f7233c…（以太坊）
bytesToHex(sha3_256('')); //   a7ffc6f8bf1ed766…（NIST 标准）
```

👉 下一步：追求极致速度的 [BLAKE2 / BLAKE3](/playground/hash/blake)。
