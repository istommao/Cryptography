---
title: RSA-PSS 签名
---

# RSA 数字签名

> 把 RSA 反过来用：**私钥签名，公钥验签**。它能证明两件事 —— 消息确实是你发的，而且一个字都没被改过。

<Status level="ok">新系统请用 RSA-PSS；PKCS#1 v1.5 签名仅为兼容老系统保留。</Status>

<Fig name="pubkey/rsa-sign"></Fig>

## 要点

- **先哈希再签**：只对消息的 SHA-256 摘要做运算，消息多长都一样快
- **只有私钥能签**：别人伪造不了
- **人人都能验**：公钥公开，谁都能核对
- **签名 ≠ 加密**：消息本身是明文，签名只管"真实、完整"

<Tool name="pubkey/rsa-pss"></Tool>

## 两种填充怎么选

|          | PKCS#1 v1.5            | PSS                      |
| -------- | ---------------------- | ------------------------ |
| 诞生     | 1993 年                | 1996 年提出              |
| 随机性   | 固定填充，签名每次相同 | 随机盐，签名每次不同     |
| 安全证明 | 设计时没有             | 有                       |
| 现状     | 老证书、老协议仍在用   | TLS 1.3 握手签名强制使用 |

```ts
const sig = await crypto.subtle.sign(
  { name: 'RSA-PSS', saltLength: 32 },
  privateKey,
  new TextEncoder().encode('hello'),
);
```

👉 下一步：更短、更快的 [椭圆曲线](/playground/ecc/curve)。
