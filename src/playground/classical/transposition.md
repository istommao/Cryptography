---
title: 栅栏与换位密码
---

# 栅栏与换位密码 Transposition Cipher

> 前面几种都在**替换**字母。换个思路：字母一个不改，只把**顺序打乱**。

<Status level="info">单独使用很弱，但"换位"这个思想一直活在 AES 等现代密码里。</Status>

<Fig name="classical/rail-fence"></Fig>

## 要点

- **换位（transposition）**：不改变字母，只改变位置
- **栅栏密码**：最简单的换位 —— 之字形写下，逐栏读出，密钥是栏数
- **列换位**：写成表格，再按密钥指定的顺序一列一列读出
- **弱点**：字母频率原封不动，重排方式有限，容易试出来

<Tool name="classical/rail-fence"></Tool>

## 两大基本手法

1949 年，香农（Shannon）把好密码的设计归结为两件事：

| 手法               | 作用                       | 古典代表 | 在 AES 里              |
| ------------------ | -------------------------- | -------- | ---------------------- |
| **混淆** Confusion | 让密文与密钥的关系变得复杂 | 替换     | S 盒（SubBytes）       |
| **扩散** Diffusion | 让明文的每一位影响大片密文 | 换位     | ShiftRows + MixColumns |

把"替换 + 换位"反复叠加很多轮，就是现代分组密码的 **SP 网络** —— 详见 [AES 原理](/playground/aes/how)。

👉 下一步：把多表替换做成一台机器 —— [Enigma](/playground/classical/enigma)。
