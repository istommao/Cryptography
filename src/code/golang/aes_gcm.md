---
group:
  title: Golang
  order: 0
order: 3
title: AES-GCM
---

# AES-256-GCM（Go 标准库）

> 认证加密：既保密又防篡改。nonce 每次随机生成并拼在密文前面，解密时原样取回。

```go
package main

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"fmt"
)

// Encrypt 返回 nonce || 密文 || 认证标签
func Encrypt(key, plaintext, aad []byte) ([]byte, error) {
	block, err := aes.NewCipher(key) // 32 字节密钥 = AES-256
	if err != nil {
		return nil, err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}
	nonce := make([]byte, gcm.NonceSize()) // 12 字节，每次加密都要全新随机
	if _, err := rand.Read(nonce); err != nil {
		return nil, err
	}
	return gcm.Seal(nonce, nonce, plaintext, aad), nil
}

func Decrypt(key, data, aad []byte) ([]byte, error) {
	block, err := aes.NewCipher(key)
	if err != nil {
		return nil, err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}
	if len(data) < gcm.NonceSize() {
		return nil, fmt.Errorf("ciphertext too short")
	}
	nonce, ciphertext := data[:gcm.NonceSize()], data[gcm.NonceSize():]
	return gcm.Open(nil, nonce, ciphertext, aad) // 被篡改会返回 error
}

func main() {
	key := make([]byte, 32)
	rand.Read(key)

	ct, _ := Encrypt(key, []byte("hello"), []byte("header"))
	pt, err := Decrypt(key, ct, []byte("header"))
	fmt.Println(string(pt), err) // hello <nil>

	ct[len(ct)-1] ^= 1 // 翻转一个比特
	_, err = Decrypt(key, ct, []byte("header"))
	fmt.Println(err) // cipher: message authentication failed
}
```

- 密钥 32 字节即 AES-256；nonce 12 字节，**同一把密钥下绝不能重复**
- `aad`（附加数据）不加密，但参与认证，适合放协议头、用户 ID 等上下文

👉 原理图解：[认证加密 AEAD](/playground/symmetric/aead)
