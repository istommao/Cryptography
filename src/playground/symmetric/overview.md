---
title: 对称加密概览
---

# 对称加密 Symmetric Encryption

> 一把钥匙，既能锁门也能开门。加密和解密用**同一把密钥** —— 这是速度最快、用得最多的一类加密。

<Status level="ok">今天的首选：AES-256-GCM 或 ChaCha20-Poly1305。</Status>

<Fig name="symmetric/same-key"></Fig>

## 三句话看懂

- **快**：比公钥加密快几个数量级，适合加密大量数据
- **密钥要保密**：双方都得有同一把密钥，怎么送过去要靠 [密钥交换](/playground/kex/dh)
- **光加密不够**：还得防篡改，所以现代做法是 [认证加密 AEAD](/playground/symmetric/aead)

## 两大流派

<Fig name="symmetric/block-vs-stream"></Fig>

## 算法现状

| 算法                              | 密钥长度     | 状态    | 一句话                          |
| --------------------------------- | ------------ | ------- | ------------------------------- |
| [DES](/playground/symmetric/des)  | 56 位        | ⛔ 破解 | 密钥太短，可暴力穷举            |
| [3DES](/playground/symmetric/des) | 168 位       | ⛔ 淘汰 | 又慢又是 64 位分组，NIST 已禁用 |
| RC4                               | 40 ~ 2048 位 | ⛔ 破解 | 密钥流有偏差，TLS 早已禁用      |
| [AES](/playground/aes/how)        | 128 ~ 256 位 | ✅ 推荐 | 全球标准，CPU 有硬件加速        |
| [ChaCha20](/playground/chacha20)  | 256 位       | ✅ 推荐 | 纯软件也很快，移动端常用        |
| [SM4](/playground/sm4)            | 128 位       | ✅ 国密 | 中国国家标准分组密码            |

👉 下一步：先看看老前辈 [DES 与 3DES](/playground/symmetric/des) 是怎么退场的。
