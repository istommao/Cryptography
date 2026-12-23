---
group:
  title: Hash
  order: 0
order: 3
title: RIPEMD-160
---

# RIPEMD-160

> 1996 年诞生于欧洲学术界，输出 160 位。它本该和 SHA-1 一起退场，却因为被写进了**比特币地址**而一直活到今天。

<Status level="warn" label="仅限兼容">尚无实用碰撞，但 160 位输出的安全余量已不足 —— 只在比特币等既有协议里使用。</Status>

<Fig name="hash/hash160"></Fig>

## 要点

- **输出**：160 位（40 个十六进制字符）
- **结构**：Merkle–Damgård，两条并行的运算线最后合并
- **最著名的用途**：比特币 `HASH160 = RIPEMD160(SHA256(公钥))`，得到 20 字节的地址主体
- **为什么不推荐**：160 位只有约 80 位抗碰撞强度，低于今天 128 位的基准线

## 动手试

```tsx
import React from 'react';
import { RipemdApp } from 'cryptography';

export default () => <RipemdApp />;
```

## JavaScript 示例

```bash
npm install @noble/hashes
```

```js
import { ripemd160 } from '@noble/hashes/ripemd160';
import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex } from '@noble/hashes/utils';

bytesToHex(ripemd160('hello world'));
// 98c615784ccb5fe5936fbc0cbe9dfdb408d92f0f

const hash160 = (pubkey) => ripemd160(sha256(pubkey)); // 比特币 HASH160
```

👉 下一步：给哈希加上一把密钥，就得到了 [HMAC 消息认证码](/playground/mac/hmac)。
