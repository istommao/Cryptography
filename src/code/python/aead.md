---
group:
  title: Python
  order: 0
order: 3
title: AEAD（推荐写法）
---

# AES-GCM / ChaCha20-Poly1305（Python）

> 用 pyca/cryptography 的高层 AEAD 接口，几行就完成"加密 + 防篡改"。安装：`pip install cryptography`

```python
import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM, ChaCha20Poly1305
from cryptography.exceptions import InvalidTag

key = AESGCM.generate_key(bit_length=256)
aead = AESGCM(key)                 # 换成 ChaCha20Poly1305(key) 用法完全一样

nonce = os.urandom(12)             # 每次加密都要全新随机，绝不重复
aad = b"header"                    # 附加数据：不加密，但受完整性保护
ct = aead.encrypt(nonce, b"hello", aad)   # 密文末尾自带 16 字节认证标签

print(aead.decrypt(nonce, ct, aad))       # b'hello'

tampered = ct[:-1] + bytes([ct[-1] ^ 1])  # 翻转一个比特
try:
    aead.decrypt(nonce, tampered, aad)
except InvalidTag:
    print("篡改被发现")
```

👉 原理图解：[认证加密 AEAD](/playground/symmetric/aead) · [ChaCha20-Poly1305](/playground/chacha20)
