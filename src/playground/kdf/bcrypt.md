---
title: bcrypt
---

# bcrypt

> 1999 年诞生，基于 Blowfish 分组密码"故意很慢"的密钥扩展。它第一个把**可调节的代价**做进了口令哈希，至今仍是很多 Web 框架的默认选项。

<Status level="warn" label="仅限遗留系统">经受住了二十多年考验，但不吃内存、输入上限 72 字节。新系统请用 Argon2id。</Status>

<Fig name="kdf/bcrypt"></Fig>

## 要点

- **代价 cost**：轮数 = 2^cost，cost 加 1，耗时翻倍
- **自带盐**：16 字节随机盐直接编码在结果里
- **固定输出**：永远是 60 个字符，建表方便
- **内存占用**：只有约 4 KB —— 这正是它不如 scrypt / Argon2 的地方

<Tool name="kdf/bcrypt"></Tool>

## 常见坑

| 坑 | 说明 |
| --- | --- |
| 72 字节截断 | 超出部分被直接丢弃；长口令、中文口令更容易撞线 |
| 先 SHA-256 再 bcrypt | 若直接传二进制摘要，遇到 `0x00` 字节会被截断 —— 要先转成 Base64 / 十六进制 |
| cost 太低 | OWASP 建议 ≥ 10；硬件允许就继续调高 |

## JavaScript 示例

```bash
npm install bcryptjs
```

```js
import bcrypt from 'bcryptjs';

const hash = await bcrypt.hash('hunter2', 10); // 注册：存 hash
const ok = await bcrypt.compare('hunter2', hash); // 登录：true / false
```

👉 下一步：第一个"吃内存"的算法 [scrypt](/playground/kdf/scrypt)。
