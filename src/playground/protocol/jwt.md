---
title: JWT
---

# JWT（JSON Web Token）

> 登录之后，服务器发给你一张**带签名的"通行证"**：上面写着你是谁、何时过期。以后每次请求带上它，服务器验一下签名就行，不用再查数据库。

<Status level="warn" label="好用但坑多">签名只防篡改、不保密；务必写死算法，并校验过期时间。</Status>

<Fig name="protocol/jwt"></Fig>

## 三段分别是什么

- **Header**：用的什么算法（`alg`）
- **Payload**：声明 —— `sub` 是谁、`exp` 何时过期、`aud` 发给谁
- **Signature**：对前两段的签名，改一个字符就对不上

<Tool name="protocol/jwt"></Tool>

## 常见的坑

| 坑                    | 后果                             | 对策                       |
| --------------------- | -------------------------------- | -------------------------- |
| `alg: none`           | 没有签名的令牌也被接受           | 服务端写死允许的算法       |
| HS / RS 算法混淆      | 攻击者拿公钥当 HMAC 密钥伪造令牌 | 同上，一把密钥只配一种算法 |
| 以为 Payload 是加密的 | 敏感信息泄露                     | 只放非敏感声明             |
| 不校验 `exp` / `aud`  | 过期的、发给别人的令牌照样能用   | 每次都校验                 |
| 弱密钥                | HS256 密钥被离线爆破             | 至少 32 字节随机密钥       |

## 算法怎么选

- 自己签、自己验：`HS256`（共享密钥）
- 别人也要验：`EdDSA` 或 `ES256`（私钥签、公钥验）

```python
import jwt  # pip install pyjwt

claims = {"sub": "alice", "exp": 1798070400}
token = jwt.encode(claims, key, algorithm="HS256")

# 验证：写死算法；exp 过期会自动报错
claims = jwt.decode(token, key, algorithms=["HS256"])
```

👉 下一步：手机上每 30 秒变一次的 [动态验证码](/playground/protocol/otp)。
