---
title: scrypt
---

# scrypt

> 2009 年 Colin Percival 为备份服务 Tarsnap 设计。它的洞见是：算力可以靠堆芯片无限并行，**内存却很贵** —— 那就让每一次猜测都必须占用一大块内存。

<Status level="ok">成熟的内存困难算法（RFC 7914），没有 Argon2 可用时的首选。</Status>

<Fig name="kdf/memory-hard"></Fig>

## 三个参数

| 参数 | 含义                          | 影响                     |
| ---- | ----------------------------- | ------------------------ |
| `N`  | CPU / 内存代价，必须是 2 的幂 | 内存和时间都随它线性增长 |
| `r`  | 块大小                        | 一般固定为 8             |
| `p`  | 并行度                        | 加大计算量，可利用多核   |

- **内存占用 ≈ 128 × N × r 字节**：N = 2¹⁷、r = 8 时约 128 MiB
- **内部流程**：PBKDF2 → 用伪随机顺序反复读写一大片内存 → PBKDF2

<Tool name="kdf/scrypt"></Tool>

## 现状与建议

- **推荐参数**：N = 2¹⁷，r = 8，p = 1（OWASP）
- **谁在用**：莱特币的工作量证明、不少加密钱包的 keystore 文件
- **局限**：内存和时间由同一个 `N` 控制，没法分开调 —— Argon2 改进了这一点

## JavaScript 示例

```js
import { scryptAsync } from '@noble/hashes/scrypt';

const salt = crypto.getRandomValues(new Uint8Array(16));
const key = await scryptAsync('口令', salt, {
  N: 2 ** 17,
  r: 8,
  p: 1,
  dkLen: 32,
});
```

👉 下一步：口令哈希竞赛的冠军 [Argon2](/playground/kdf/argon2)。
