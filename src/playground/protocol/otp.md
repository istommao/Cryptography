---
title: 动态口令 HOTP / TOTP
---

# 一次性口令 HOTP / TOTP

> 手机 App 上每 30 秒变一次的 6 位数字，就是 TOTP。手机和服务器共享一把密钥，各自用**密钥 + 当前时间**算一遍，结果一样就放行。

<Status level="warn" label="够用，但防不了钓鱼">作为第二因素已经非常普及；要抗钓鱼请用 Passkeys / WebAuthn。</Status>

<Fig name="protocol/otp"></Fig>

## 要点

- **HOTP**（RFC 4226）：`HMAC(密钥, 计数器)`，再截成 6 位数字
- **TOTP**（RFC 6238）：把计数器换成 `⌊Unix 时间 ÷ 30⌋`
- **离线可用**：只靠共享密钥和时钟，不需要联网
- **一次一用**：同一个验证码只该被接受一次

<Tool name="protocol/otp"></Tool>

## 安全提示

| 风险         | 说明                                                        |
| ------------ | ----------------------------------------------------------- |
| 实时钓鱼     | 假网站把你输入的验证码立刻转给真网站，TOTP 挡不住           |
| 服务器被拖库 | 服务器存的是密钥原文，泄露后要全部重置                      |
| 换手机       | 密钥在旧手机里，记得保存恢复码                              |
| 更好的选择   | Passkeys / WebAuthn：私钥不出设备，而且绑定域名，天然抗钓鱼 |

```python
import pyotp  # pip install pyotp

secret = pyotp.random_base32()   # 生成共享密钥，做成二维码给用户扫
totp = pyotp.TOTP(secret)
print(totp.now())                # 当前验证码
print(totp.verify("492039"))     # 校验用户输入
```

👉 下一步：聊天软件如何做到"每条消息一把密钥" —— [Signal 协议与双棘轮](/playground/protocol/signal)。
