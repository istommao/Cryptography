---
group:
  title: Golang
  order: 0
order: 3
title: ML-KEM（后量子）
---

# ML-KEM-768 密钥封装（Go 标准库）

> 后量子密钥交换已经进了标准库：Go 1.24+ 自带 crypto/mlkem，实现 FIPS 203。

```go
package main

import (
	"bytes"
	"crypto/mlkem"
	"fmt"
)

func main() {
	// 接收方：生成密钥对，公开"封装密钥"（1184 字节）
	dk, err := mlkem.GenerateKey768()
	if err != nil {
		panic(err)
	}
	ek := dk.EncapsulationKey()

	// 发送方：用封装密钥得到 共享密钥(32 字节) + 密文(1088 字节)，把密文发回去
	shared1, ciphertext := ek.Encapsulate()

	// 接收方：用解封装密钥从密文里取出同一把共享密钥
	shared2, err := dk.Decapsulate(ciphertext)
	if err != nil {
		panic(err)
	}

	fmt.Println(len(ek.Bytes()), len(ciphertext), len(shared1)) // 1184 1088 32
	fmt.Println(bytes.Equal(shared1, shared2))                  // true
}
```

- 实际部署建议与 X25519 **混合**使用（TLS 里的 X25519MLKEM768），任一未被攻破即安全

👉 原理图解：[ML-KEM 密钥封装](/playground/pqc/mlkem) · [迁移路线与混合模式](/playground/pqc/migration)
