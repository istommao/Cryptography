---
title: ML-KEM（Kyber）
---

# ML-KEM 密钥封装 Kyber

> ML-KEM 是 NIST 的首个后量子**密钥封装**标准（FIPS 203，2024），前身叫 CRYSTALS-Kyber。它接替 DH / ECDH，负责让双方商量出一把共享密钥。

<Status level="ok">首选 ML-KEM-768，并与 X25519 组成混合模式使用。</Status>

<Fig name="pqc/kem"></Fig>

## 和 Diffie-Hellman 有什么不同

- **DH**：双方各出一份公钥，"一起算"出共享密钥
- **KEM**：一方生成随机密钥，用对方公钥**封装**后寄过去
- 结果一样：双方都拿到一把 32 字节的对称密钥

<Tool name="pqc/mlkem"></Tool>

## 尺寸对比（字节）

| 算法           | 安全级别  | 公钥 | 密文 | 共享密钥 |
| -------------- | --------- | ---- | ---- | -------- |
| X25519（经典） | ≈ AES-128 | 32   | 32   | 32       |
| ML-KEM-512     | ≈ AES-128 | 800  | 768  | 32       |
| **ML-KEM-768** | ≈ AES-192 | 1184 | 1088 | 32       |
| ML-KEM-1024    | ≈ AES-256 | 1568 | 1568 | 32       |

- 运算速度不输 X25519，代价是公钥和密文**大了几十倍**
- X25519 一行里的"密文"指对方发来的公钥

## 代码示例

```js
import { ml_kem768 } from '@noble/post-quantum/ml-kem';

// Alice：生成密钥对，把 publicKey 发给 Bob
const { publicKey, secretKey } = ml_kem768.keygen();
// Bob：封装，把 cipherText 发回 Alice
const { cipherText, sharedSecret } = ml_kem768.encapsulate(publicKey);
// Alice：解封装，得到与 Bob 相同的 sharedSecret
const same = ml_kem768.decapsulate(cipherText, secretKey);
```

👉 下一步：密钥交换解决了，签名怎么办？看 [后量子签名](/playground/pqc/mldsa)。
