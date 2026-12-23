---
title: Argon2
---

# Argon2

> 2015 年 Password Hashing Competition 的冠军，2021 年成为 RFC 9106。内存、时间、并行度**三个旋钮各自独立**，是今天存口令的标准答案。

<Status level="ok">新系统直接用 Argon2id。最低参数：m = 19 MiB，t = 2，p = 1。</Status>

<Fig name="kdf/argon2"></Fig>

## 三个旋钮

| 参数 | 含义         | 怎么调                         |
| ---- | ------------ | ------------------------------ |
| `m`  | 内存大小     | 服务器扛得住的前提下，越大越好 |
| `t`  | 遍数（时间） | 内存定好后，用它凑到目标耗时   |
| `p`  | 并行度       | 一般取 1，或等于可用核数       |

<Tool name="kdf/argon2"></Tool>

## 该用哪个变体

- **Argon2id** ✅：混合模式，既抗 GPU 又抗侧信道 —— 没有特殊理由就选它
- **Argon2d**：抗 GPU 最强，但有侧信道风险，多用于加密货币
- **Argon2i**：抗侧信道，但抗 GPU 稍弱

## 推荐参数

| 来源                 | 参数                                                  |
| -------------------- | ----------------------------------------------------- |
| OWASP（最低线）      | m = 19 MiB，t = 2，p = 1；或 m = 46 MiB，t = 1，p = 1 |
| RFC 9106（内存受限） | m = 64 MiB，t = 3，p = 4                              |
| RFC 9106（首选）     | m = 2 GiB，t = 1，p = 4                               |

> 调参思路：先把内存给到服务器能承受的上限，再用 `t` 把单次耗时调到用户可接受的范围（通常几百毫秒以内）。

## JavaScript 示例

```js
import { argon2idAsync } from '@noble/hashes/argon2';

const salt = crypto.getRandomValues(new Uint8Array(16));
// m 的单位是 KiB：19456 KiB = 19 MiB
const hash = await argon2idAsync('口令', salt, {
  m: 19456,
  t: 2,
  p: 1,
  dkLen: 32,
});
```

👉 下一步：不是用来存口令、而是用来"一把密钥变多把"的 [HKDF](/playground/hkdf)。
