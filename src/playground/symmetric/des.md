---
title: DES 与 3DES
---

# DES 与 3DES

> 1977 年成为美国标准的 DES 是现代分组密码的起点。它的结构至今没有被"巧妙"地攻破，却输给了时间：**56 位密钥太短了**。

<Status level="bad">DES 可被暴力穷举，3DES 也已被 NIST 禁止用于加密 —— 新系统请用 AES。</Status>

<Fig name="symmetric/feistel"></Fig>

## 要点

- **DES**：64 位分组、56 位密钥、16 轮 Feistel
- **3DES**：用三把密钥做"加密 → 解密 → 加密"，强度约 112 位，但慢三倍
- **64 位分组太小**：同一把密钥加密几十 GB 后，密文块开始碰撞（Sweet32 攻击）

<Tool name="symmetric/des"></Tool>

## 退场时间线

| 年份 | 事件                                           |
| ---- | ---------------------------------------------- |
| 1977 | DES 成为美国联邦标准                           |
| 1998 | EFF 的专用机器 Deep Crack 约 56 小时穷举出密钥 |
| 2001 | AES 发布，接替 DES                             |
| 2016 | Sweet32 攻击：64 位分组的 3DES 也不再安全      |
| 2023 | NIST 自年底起禁止用 3DES 加密                  |

👉 下一步：接班人 [AES 是怎么工作的](/playground/aes/how)。
