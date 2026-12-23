---
title: 随机数与 CSPRNG
---

# 随机数与 CSPRNG

> 密钥、盐、nonce、令牌……**一切秘密都从随机数开始**。随机数能被猜到，再强的算法也白搭。

<Status level="ok">只用操作系统提供的 CSPRNG：浏览器 crypto.getRandomValues()、Python secrets、Go crypto/rand。</Status>

<Fig name="basics/random"></Fig>

## 要点

- **普通随机数（PRNG）**：只求"看起来均匀"，知道内部状态就能算出全部输出
- **密码学安全随机数（CSPRNG）**：即使看到大量输出，也**无法预测**下一个
- **熵**：不可预测性的度量。128 bit 熵 = 要猜 2¹²⁸ 次
- **种子**：CSPRNG 由系统熵池播种，应用程序不需要也不应该自己设种子

<Tool name="basics/random"></Tool>

## 常见坑

| 错误做法                 | 为什么危险                               |
| ------------------------ | ---------------------------------------- |
| `Math.random()` 生成令牌 | 内部状态可从输出反推，后续输出全部可预测 |
| 用当前时间做种子         | 种子可以枚举，几秒内就能穷举完           |
| `rand % n` 取范围        | 取模偏差：某些值出现得更频繁             |
| 自己发明随机算法         | 几乎必然存在统计缺陷                     |

✅ **正确做法**：一律使用系统 CSPRNG；需要某个范围内的整数时用拒绝采样（如 Python 的 `secrets.randbelow()`）。

## 代码示例

```js
// 浏览器 / Node.js：32 字节（256 bit）密钥
const key = crypto.getRandomValues(new Uint8Array(32));
```

```python
import secrets
key = secrets.token_bytes(32)        # 密钥
token = secrets.token_urlsafe(32)    # URL 安全的令牌
```

👉 基础补完了，进入现代密码学的第一块积木：[哈希函数](/playground/hash/overview)。
