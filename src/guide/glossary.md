---
title: 术语表
---

# 术语表

> 密码学的名词不少，但常用的就这些。每条只用一句话。

## 基本概念

| 术语          | English                | 一句话                          |
| ------------- | ---------------------- | ------------------------------- |
| 明文 / 密文   | Plaintext / Ciphertext | 加密前的原文 / 加密后的乱码     |
| 密钥          | Key                    | 决定加密结果的那串秘密比特      |
| 对称 / 非对称 | Symmetric / Asymmetric | 加解密用同一把钥匙 / 用一对钥匙 |
| 公钥 / 私钥   | Public / Private key   | 可以公开的那把 / 必须保密的那把 |
| 哈希（摘要）  | Hash / Digest          | 数据的定长"指纹"，无法反推      |
| 熵            | Entropy                | 有多"猜不到"，以比特计          |

## 常见零件

| 术语 | English | 一句话 |
| --- | --- | --- |
| nonce | Number used once | 只用一次的数，保证相同明文加密结果不同 |
| IV | Initialization Vector | 初始向量，作用类似 nonce |
| 盐 | Salt | 给每个口令加的随机值，防彩虹表 |
| MAC | Message Authentication Code | 带密钥的校验值，防篡改 |
| AEAD | Authenticated Encryption with Associated Data | 加密与防篡改一步到位 |
| KDF | Key Derivation Function | 从一个秘密派生出多把密钥 |
| KEM | Key Encapsulation Mechanism | 用公钥"封装"出一把共享密钥 |
| 数字签名 | Digital Signature | 用私钥生成、公钥验证的"电子印章" |
| 证书 | Certificate | CA 签发的"这把公钥属于谁"的证明 |

## 安全性质

| 术语       | English                      | 一句话                           |
| ---------- | ---------------------------- | -------------------------------- |
| 前向保密   | Forward Secrecy              | 长期密钥泄露，也解不开过去的会话 |
| 抗碰撞     | Collision Resistance         | 找不到两份哈希相同的数据         |
| 侧信道     | Side Channel                 | 从耗时、功耗等"旁路"泄露秘密     |
| 后量子     | Post-Quantum (PQC)           | 量子计算机也难以攻破的算法       |
| 零知识     | Zero-Knowledge               | 证明"我知道"，却不透露知道什么   |
| 端到端加密 | End-to-End Encryption (E2EE) | 只有通信两端能解密，服务器也不行 |

👉 回到 [全景图](/guide)
