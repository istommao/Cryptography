---
title: 分组模式
---

# 分组模式 Block Cipher Modes

> AES 一次只能加密 16 字节。数据更长怎么办？切成块，再用某种"模式"把它们串起来 —— **模式选错，AES 再强也白搭**。

<Status level="warn" label="选对模式">首选带认证的 GCM；ECB 永远不要用。</Status>

<Fig name="symmetric/modes"></Fig>

## 亲眼看看 ECB 的问题

<Tool name="symmetric/ecb-penguin"></Tool>

## 该用哪个

| 模式 | 结论          | 原因                                         |
| ---- | ------------- | -------------------------------------------- |
| ECB  | ⛔ 不要用     | 相同的明文块得到相同的密文块，泄露数据的结构 |
| CBC  | ⚠️ 仅为兼容   | 没有认证；处理不当会遭 padding oracle 攻击   |
| CTR  | ⚠️ 需另加 MAC | 密文的比特可被任意翻转；nonce 重用即泄密     |
| GCM  | ✅ 推荐       | CTR 加密 + GHASH 认证，一步到位              |

👉 下一步：GCM 这类"加密 + 认证"的模式叫 [认证加密 AEAD](/playground/symmetric/aead)。
