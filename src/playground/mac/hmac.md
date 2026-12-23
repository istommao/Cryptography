---
title: HMAC
---

# HMAC 消息认证码

> 哈希只能发现"数据坏了"，却挡不住有人**故意改完再重算一遍指纹**。给哈希加上一把共享密钥，就得到了 MAC：没有密钥，谁也伪造不出正确的标签。

<Status level="ok">HMAC-SHA256 是最通用的消息认证方案：API 签名、JWT（HS256）、TLS、HKDF 都在用。</Status>

<Fig name="mac/hmac"></Fig>

## 要点

- **保证什么**：完整性（没被改）+ 来源认证（来自持有密钥的人）
- **不保证什么**：不加密内容；双方共用密钥，所以**不能防抵赖**（那是数字签名的事）
- **输入**：密钥 `K` + 消息 `m`；**输出**：定长标签 tag
- **校验**：接收方重算一遍，再用**常数时间比较**对比标签

<Tool name="mac/hmac"></Tool>

## 为什么不能直接 H(key ‖ msg)

<Fig name="mac/length-extension"></Fig>

- MD5、SHA-1、SHA-2 都中招；HMAC 的两层结构正是为此而生
- SHA-3、BLAKE2/3 天然免疫，但直接用 HMAC 依然是最省心的选择

## 常见坑

| 坑               | 正确做法                                                  |
| ---------------- | --------------------------------------------------------- |
| 用 `==` 比较标签 | 用常数时间比较（如 `crypto.timingSafeEqual`），防计时攻击 |
| 密钥太短 / 可猜  | 用随机生成的密钥，长度不小于哈希输出                      |
| 没防重放         | 把时间戳或序号一起算进 MAC                                |

> 其他 MAC：**CMAC**（基于 AES）、**Poly1305**（配合 ChaCha20，极快）、**KMAC**（基于 SHA-3）。

## JavaScript 示例（WebCrypto）

```js
const enc = new TextEncoder();
const key = await crypto.subtle.importKey(
  'raw',
  enc.encode('my-secret-key'),
  { name: 'HMAC', hash: 'SHA-256' },
  false,
  ['sign', 'verify'],
);
const tag = await crypto.subtle.sign('HMAC', key, enc.encode('hello'));
// verify 内部就是常数时间比较
const ok = await crypto.subtle.verify('HMAC', key, tag, enc.encode('hello'));
```

👉 下一步：既要保密又要防篡改，进入 [对称加密](/playground/symmetric/overview)。
