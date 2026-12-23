---
group:
  title: ChaCha20
  order: 0
order: 3
title: ChaCha20-Poly1305
---

# ChaCha20-Poly1305

> Daniel J. Bernstein 设计的流密码 **ChaCha20**，配上消息认证码 **Poly1305**，组成了 AES-GCM 之外的另一个主流 AEAD。

<Status level="ok">RFC 8439 标准；TLS 1.3、WireGuard、SSH 都在用。</Status>

<Fig name="symmetric/chacha"></Fig>

## 要点

- **参数**：256 位密钥 + 96 位 nonce + 32 位计数器
- **ARX**：只用加法、循环移位、异或 —— 不查表，不怕缓存时序攻击
- **快**：在没有 AES 硬件加速的设备上比 AES 更快
- **XChaCha20**：nonce 加长到 192 位，可以放心随机生成

<Tool name="symmetric/chacha"></Tool>

## JavaScript 示例

```bash
npm install @noble/ciphers
```

```js
import { chacha20poly1305 } from '@noble/ciphers/chacha';
import { randomBytes } from '@noble/ciphers/webcrypto';

const key = randomBytes(32);
const nonce = randomBytes(12); // 同一把 key 下不能重复
const msg = new TextEncoder().encode('hello');

// 结果 = 密文 ‖ 16 字节标签；解密时发现被篡改会抛出异常
const sealed = chacha20poly1305(key, nonce).encrypt(msg);
const opened = chacha20poly1305(key, nonce).decrypt(sealed);
```

👉 下一步：密钥从哪来？如果来自用户口令，先看 [口令存储与密钥派生](/playground/kdf/password)。
