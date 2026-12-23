---
group:
  title: Python
  order: 0
order: 3
title: AES-GCM（底层接口）
nav:
  title: Code
  order: 3
---

# AES-GCM（Python，底层接口）

> 下面是用 `Cipher` 底层接口手工拼接"密文 + 标签"的写法。新代码更推荐 [高层 AEAD 接口](/code/python/aead)。

<Alert type="warning">
GCM 的 IV（nonce）在同一把密钥下<strong>绝不能重复</strong>：每条消息都要换一个新的随机 12 字节 IV，并随密文一起保存或传输。不要像"一个对象固定一个 IV"那样长期复用。
</Alert>

```bash
pip install cryptography
```

```python
import base64

from cryptography.hazmat.primitives import padding
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend


class AESCrypto(object):
    """AESCrypto."""

    def __init__(self, aes_key, aes_iv):
        if not isinstance(aes_key, bytes):
            aes_key = aes_key.encode()

        if not isinstance(aes_iv, bytes):
            aes_iv = aes_iv.encode()

        self.aes_key = aes_key
        self.aes_iv = aes_iv


    def gcm_encrypt(self, data):
        encryptor = Cipher(
            algorithms.AES(self.aes_key),
            modes.GCM(self.aes_iv),
            backend=default_backend()
        ).encryptor()

        # associated_data will be authenticated but not encrypted,
        # it must also be passed in on decryption.
        # encryptor.authenticate_additional_data(associated_data)

        if isinstance(data, str):
            data = data.encode("utf-8")

        ciphertext = encryptor.update(data) + encryptor.finalize()

        result = ciphertext + encryptor.tag
        return result

    def gcm_decrypt(self, bytes_data):
        tag = bytes_data[-16:]
        ciphertext = bytes_data[:-16]

        decryptor = Cipher(
            algorithms.AES(self.aes_key),
            modes.GCM(self.aes_iv, tag),
            backend=default_backend()
        ).decryptor()

        # We put associated_data back in or the tag will fail to verify
        # when we finalize the decryptor.
        # decryptor.authenticate_additional_data(associated_data)

        result = decryptor.update(ciphertext) + decryptor.finalize()

        return result.decode("utf-8")



aes = AESCrypto(key, iv)
byte_data = aes.gcm_encrypt("hello".encode("utf-8"))

text = aes.gcm_decrypt(byte_data)
```
