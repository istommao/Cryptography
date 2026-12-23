---
title: 认证加密 AEAD
---

# 认证加密 AEAD

> 加密只保证"看不懂"，不保证"没被改"。AEAD（Authenticated Encryption with Associated Data）把**加密和防篡改合成一步**，是现代加密的默认做法。

<Status level="ok">新系统一律使用 AEAD：AES-GCM 或 ChaCha20-Poly1305。</Status>

<Fig name="symmetric/aead"></Fig>

## 要点

- **输出** = 密文 + 认证标签（Tag），解密前先验标签
- **AAD**：不需要加密、但不许被改的数据，比如协议头、用户 ID
- **Nonce**："只用一次的数"，不必保密，但同一把密钥下绝不能重复

<Tool name="symmetric/aead"></Tool>

## Nonce 重用为什么致命

<Fig name="symmetric/nonce-reuse"></Fig>

在 GCM 里更糟：攻击者还能算出认证密钥，从此可以伪造消息。

## 怎么选

| 算法 | Nonce | 适合 |
| --- | --- | --- |
| AES-256-GCM | 96 位，用计数器或随机数 | 有 AES 硬件加速的服务器和 PC，默认首选 |
| [ChaCha20-Poly1305](/playground/chacha20) | 96 位 | 没有 AES 指令的手机、嵌入式设备 |
| XChaCha20-Poly1305 | 192 位，可放心随机生成 | 不方便维护计数器的场景 |
| AES-GCM-SIV | 96 位，重复了也不致命 | 担心 nonce 意外重复（RFC 8452） |

```js
// 浏览器 WebCrypto：AES-256-GCM
const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, [
  'encrypt',
  'decrypt',
]);
const iv = crypto.getRandomValues(new Uint8Array(12)); // 每次都换新的
const aad = new TextEncoder().encode('msg-id: 42');
const msg = new TextEncoder().encode('hello');

// 结果 = 密文 ‖ 16 字节标签；解密时发现被篡改会抛出异常
const params = { name: 'AES-GCM', iv, additionalData: aad };
const sealed = await crypto.subtle.encrypt(params, key, msg);
const opened = await crypto.subtle.decrypt(params, key, sealed);
```

👉 下一步：另一位主力 [ChaCha20-Poly1305](/playground/chacha20)。
