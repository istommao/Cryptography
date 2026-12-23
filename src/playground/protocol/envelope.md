---
title: 混合加密（数字信封）
---

# 混合加密 Hybrid Encryption

> 公钥加密很慢，对称加密又没法把密钥安全地送过去。把两者拼起来：**用对称密钥加密数据，再用对方的公钥把这把密钥"装进信封"**。

<Status level="ok">几乎所有"用公钥加密"的系统，实际都是这种组合：TLS、HPKE、PGP、age。</Status>

<Fig name="protocol/envelope"></Fig>

## 三步看懂

- **造钥匙**：随机生成一把一次性的会话密钥
- **锁数据**：用它做 AEAD 加密（如 AES-GCM），多大的文件都快
- **封钥匙**：用接收方公钥把会话密钥"封装"起来，和密文一起发出

<Tool name="protocol/envelope"></Tool>

## 现实中的"信封"

| 系统             | 会话密钥怎么来          | 数据用什么加密              |
| ---------------- | ----------------------- | --------------------------- |
| HPKE（RFC 9180） | X25519 / P-256 的 KEM   | AES-GCM / ChaCha20-Poly1305 |
| TLS 1.3          | X25519MLKEM768 密钥交换 | AES-GCM / ChaCha20-Poly1305 |
| age              | X25519                  | ChaCha20-Poly1305           |
| OpenPGP          | RSA / ECDH              | AES                         |

## 常见坑

- 别用 RSA 直接加密大段数据 —— 又慢又有长度上限
- 每次加密都要换新的会话密钥
- 别自己拼协议，直接用 HPKE、age 这类成熟方案

```bash
age-keygen -o key.txt                        # 生成密钥对
age -r age1ql3z7hjy… -o file.zip.age file.zip  # 用对方公钥加密
age -d -i key.txt -o file.zip file.zip.age     # 用自己的私钥解密
```

👉 下一步：公钥凭什么可信？看 [X.509 证书与 PKI](/playground/x509)。
