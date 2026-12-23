---
group:
  title: SM Crypto
  order: 0
order: 3
title: SM4
---

# SM4 国密分组密码

> 中国的对称加密标准（GB/T 32907）：128 位密钥、128 位分组 —— 可以理解为国密版的 AES-128。

<Status level="ok" label="合规场景首选">算法本身安全；和 AES 一样，要搭配 GCM 等认证加密模式，别用 ECB。</Status>

<Fig name="gm/family-sm4"></Fig>

## 要点

- 密钥 **128 位**，分组 **128 位**，共 **32 轮**
- 最初用于无线局域网标准 WAPI，2006 年公开
- 和 AES 一样需要选[工作模式](/playground/symmetric/modes)：推荐 GCM / CTR，避免 ECB
- TLS 1.3 有国密套件 `TLS_SM4_GCM_SM3`（RFC 8998）

## 在线演示

下面的演示使用固定的示例密钥与 IV，仅供体验 ECB / CBC 的区别，请勿用于真实数据。

```tsx
import React from 'react';
import { SM4App } from 'cryptography';

export default () => <SM4App />;
```

> 在线演示基于 [gm-crypto](https://github.com/byte-fe/gm-crypto)：纯 JavaScript 实现的国密算法库，支持 Node.js 与浏览器。

👉 下一步：把公钥加密和对称加密拼起来 —— [混合加密](/playground/protocol/envelope)。
