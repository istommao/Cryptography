---
title: 后量子签名
---

# 后量子签名 ML-DSA / SLH-DSA / FN-DSA

> RSA、ECDSA、Ed25519 的签名都会被 Shor 算法伪造。NIST 选了三种后量子签名来接班，各有所长。

<Status level="ok">通用场景选 ML-DSA-65；想要最保守的安全假设，选 SLH-DSA。</Status>

<Fig name="pqc/sig-family"></Fig>

## 三选一

| 算法                    | 数学基础 | 标准             | 特点                       |
| ----------------------- | -------- | ---------------- | -------------------------- |
| **ML-DSA**（Dilithium） | 格       | FIPS 204         | 速度快、实现简单，默认首选 |
| **SLH-DSA**（SPHINCS+） | 只靠哈希 | FIPS 205         | 假设最保守，签名很大       |
| **FN-DSA**（Falcon）    | 格       | FIPS 206（草案） | 签名最小，实现难度高       |

另有"有状态"的哈希签名 LMS / XMSS，常用于固件签名。

<Tool name="pqc/sig"></Tool>

## 上手前要知道

- **尺寸**是最大的代价：一个 ML-DSA-65 签名 3309 字节，是 Ed25519 的 50 多倍
- 证书链里有多个公钥和签名，握手数据会明显变大
- SLH-DSA 有 `s`（签名小）和 `f`（签名快）两种变体，按需选择

## 代码示例

```js
import { ml_dsa65 } from '@noble/post-quantum/ml-dsa';

const { publicKey, secretKey } = ml_dsa65.keygen();
const msg = new TextEncoder().encode('hello');
const sig = ml_dsa65.sign(secretKey, msg);
const ok = ml_dsa65.verify(publicKey, msg, sig); // true
```

👉 下一步：这些算法怎么平稳地换上去？看 [迁移路线与混合模式](/playground/pqc/migration)。
