---
title: BLAKE2 / BLAKE3
---

# BLAKE2 / BLAKE3

> BLAKE 是 SHA-3 竞赛的决赛选手，虽然没夺冠，却因为**又快又安全**在工程界大受欢迎：BLAKE2（2012）比 MD5 还快，BLAKE3（2020）再借助树形结构把多核吃满。

<Status level="ok">安全性经过充分分析，速度一流；唯一的短板是没有进入 NIST / FIPS 标准。</Status>

<Fig name="hash/blake3-tree"></Fig>

## 三兄弟

| 算法    | 输出                  | 特点                | 谁在用             |
| ------- | --------------------- | ------------------- | ------------------ |
| BLAKE2b | 最长 512 位           | 64 位平台最快       | Argon2、libsodium  |
| BLAKE2s | 最长 256 位           | 适合 32 位 / 嵌入式 | WireGuard          |
| BLAKE3  | 默认 256 位，可任意长 | 树形并行、只有 7 轮 | 文件校验、内容寻址 |

<Tool name="hash/blake"></Tool>

## 为什么选它

- **快**：软件实现下明显快于 SHA-2 / SHA-3
- **功能内置**：带密钥模式（当 MAC 用）、密钥派生、可变长输出，不用再套 HMAC
- **没有长度扩展**问题

## 什么时候别选

- 需要 **FIPS / 合规认证** → 用 SHA-2 / SHA-3
- **存口令** → 再快的哈希也不行，用 [Argon2id](/playground/kdf/argon2)

## JavaScript 示例

```js
import { blake3 } from '@noble/hashes/blake3';
import { bytesToHex } from '@noble/hashes/utils';

bytesToHex(blake3('hello world'));
// d74981efa70a0c880b8d8c1985d075dbcbf679b99a5f9914e5aaf96b831a9e24
```

👉 下一步：比特币地址里的老面孔 [RIPEMD-160](/playground/hash/ripemd)。
