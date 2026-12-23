---
title: 哈希函数入门
---

# 哈希函数入门 Hash Function

> 把任意长度的数据"搅碎"成一段**固定长度的指纹**。数据哪怕只改 1 个比特，指纹就面目全非 —— 而且没法从指纹倒推出原文。

<Status level="ok">新项目首选 SHA-256 / SHA-3 / BLAKE3；MD5 与 SHA-1 只能用于非安全场景。</Status>

<Fig name="hash/intro"></Fig>

## 它能干什么

- **校验完整性**：下载文件后比对指纹，确认没被篡改
- **数字签名**：先哈希再签名，签的是指纹而不是整份文件
- **存口令**：数据库只存指纹（还要加盐 + 慢哈希，见 [口令该怎么存](/playground/kdf/password)）
- **去重与寻址**：Git、区块链、内容寻址存储都靠它

<Tool name="hash/avalanche"></Tool>

## 家族速查

| 算法 | 输出 | 结构 | 现状 |
| --- | --- | --- | --- |
| [MD5](/playground/hash) | 128 位 | Merkle–Damgård | ⛔ 2004 年已出碰撞 |
| [SHA-1](/playground/hash/sha1) | 160 位 | Merkle–Damgård | ⛔ 2017 年已出碰撞 |
| [SHA-2](/playground/hash/sha2) | 224 ~ 512 位 | Merkle–Damgård | ✅ 当前主力 |
| [SHA-3](/playground/hash/sha3) | 224 ~ 512 位 | 海绵 | ✅ 最新标准 |
| [BLAKE2 / BLAKE3](/playground/hash/blake) | 256 / 512 位 | HAIFA / 树 | ✅ 速度最快 |
| [SM3](/playground/sm3) | 256 位 | Merkle–Damgård | ✅ 国密标准 |
| [RIPEMD-160](/playground/hash/ripemd) | 160 位 | Merkle–Damgård | ⚠️ 仅比特币等遗留场景 |

> 哈希 **不是加密**：没有密钥，也不能"解密"。它也不等于 Base64 这类 [编码](/playground/basics/encoding)。

👉 下一步：从最经典、也最该被淘汰的 [MD5](/playground/hash) 看起。
