---
group:
  title: HKDF
  order: 0
order: 3
title: HKDF
---

# HKDF

> 握手之后双方手里只有**一份**共享秘密，可加密、认证、双向通信各需要一把密钥。HKDF 干的就是这件事：把一份密钥材料，安全地"变"成任意多把互不相关的子密钥。

<Status level="ok">基于 HMAC 的标准密钥派生（RFC 5869）：TLS 1.3、Signal、WireGuard、HPKE 都在用。</Status>

<Fig name="kdf/hkdf"></Fig>

## 要点

- **Extract 提取**：`PRK = HMAC(salt, IKM)`，把不够均匀的输入浓缩成一把好密钥
- **Expand 扩展**：`OKM = HMAC(PRK, info ‖ 计数器) …`，按需输出任意长度
- **info 是关键**：不同用途传不同的 info，得到的密钥彼此独立
- **它很快，也应该快**：输入本身已是高熵秘密，不需要"拖慢"

## 动手试

```tsx
import React from 'react';
import { HKDFApp } from 'cryptography';

export default () => <HKDFApp />;
```

## 常见坑

| 坑                         | 正确做法                                                         |
| -------------------------- | ---------------------------------------------------------------- |
| 拿 HKDF 处理用户口令       | 口令是低熵的，要用 [Argon2id](/playground/kdf/argon2) 这类慢哈希 |
| 所有用途共用一个 info      | 每个用途一个独特的 info，如 `"myapp v1 encryption"`              |
| 把同一把密钥既加密又做 MAC | 先 HKDF 派生出两把，各司其职                                     |

## JavaScript 示例（WebCrypto）

```js
const enc = new TextEncoder();
const ikm = await crypto.subtle.importKey('raw', sharedSecret, 'HKDF', false, ['deriveBits']);

const derive = (info) =>
  crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode(info) },
    ikm,
    256, // 输出 256 位
  );

const encKey = await derive('myapp v1 encryption');
const macKey = await derive('myapp v1 mac');
```

👉 下一步：这份"共享秘密"是怎么来的？看 [Diffie-Hellman 密钥交换](/playground/kex/dh)。
