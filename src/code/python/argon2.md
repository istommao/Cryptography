---
group:
  title: Python
  order: 0
order: 3
title: Argon2id 存口令
---

# Argon2id 口令哈希（Python）

> 存用户口令的首选。安装：pip install argon2-cffi

```python
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

# OWASP 建议的最低参数：19 MiB 内存、2 轮、1 线程
ph = PasswordHasher(time_cost=2, memory_cost=19456, parallelism=1)

stored = ph.hash("correct horse battery staple")   # 盐自动随机生成并编码在结果里
print(stored)   # $argon2id$v=19$m=19456,t=2,p=1$<salt>$<hash>

try:
    ph.verify(stored, "wrong password")
except VerifyMismatchError:
    print("口令错误")

print(ph.verify(stored, "correct horse battery staple"))  # True
print(ph.check_needs_rehash(stored))  # 参数调高后，登录成功时顺手重新哈希
```

👉 原理图解：[口令该怎么存](/playground/kdf/password) · [Argon2](/playground/kdf/argon2)
