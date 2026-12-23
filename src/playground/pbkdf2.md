---
group:
  title: PBKDF2
  order: 0
order: 3
title: PBKDF2
---

# PBKDF2

> 2000 年标准化（PKCS #5 / RFC 2898）的"元老级"方案：把 HMAC **重复几十万次**，硬生生把一次猜测拖慢。WPA2 Wi-Fi、磁盘加密、口令管理器里都有它。

<Status level="warn" label="能用，但非首选">只消耗算力、不消耗内存，GPU 一样跑得飞快。新系统优先 Argon2id；需要 FIPS 合规时才选它。</Status>

<Fig name="kdf/pbkdf2"></Fig>

## 要点

- **输入**：口令、盐、迭代次数 `c`、输出长度
- **原理**：`U₁ = HMAC(口令, 盐 ‖ 块序号)`，`U₂ = HMAC(口令, U₁)` … 全部异或起来
- **唯一的旋钮**：迭代次数，越大越慢
- **优点**：简单、到处都有（WebCrypto 原生支持）

<Tool name="kdf/pbkdf2"></Tool>

## 现状与建议

| 项目 | 建议 |
| --- | --- |
| 迭代次数 | HMAC-SHA256 至少 600,000 次（OWASP） |
| 盐 | 每个用户随机生成，≥ 16 字节 |
| 弱点 | 不吃内存 → GPU / ASIC 可大规模并行 |
| 更好的选择 | [Argon2id](/playground/kdf/argon2) > [scrypt](/playground/kdf/scrypt) > [bcrypt](/playground/kdf/bcrypt) > PBKDF2 |

## JavaScript 示例（WebCrypto）

```js
const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));

const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
  'deriveBits',
]);
const bits = await crypto.subtle.deriveBits(
  { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 },
  base,
  256, // 输出 256 位
);
```

👉 下一步：靠 Blowfish 把自己变慢的 [bcrypt](/playground/kdf/bcrypt)。
