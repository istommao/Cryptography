# cryptography

📒 图解密码学：从凯撒密码到后量子时代，每个算法都能在浏览器里动手试。

- 🌍 在线版：<https://crypto-online.cn/> · Playground：<https://crypto-online.cn/playground>（镜像：<https://istommao.github.io/Cryptography/>）
- 💻 桌面版 CryptoBox：<https://github.com/istommao/CryptoBox>

![screenshot2.png](screenshot2.png)

## 内容地图

| 板块              | 内容                                                                  |
| ----------------- | --------------------------------------------------------------------- |
| 🧭 指南           | 全景图 · 简史时间线 · 2026 选型速查 · 常见翻车 · 术语表               |
| 🏛️ 古典密码       | 凯撒 · 替换与频率分析 · 维吉尼亚 · 栅栏/换位 · Enigma · 一次性密码本  |
| 🔤 编码与随机数   | Base64 / Hex / Base58 · CSPRNG                                        |
| 🧬 哈希函数       | MD5 · SHA-1 · SHA-2 · SHA-3 · Keccak · BLAKE2/3 · RIPEMD-160          |
| 🏷️ 消息认证码     | HMAC                                                                  |
| 🔐 对称加密       | DES/3DES · AES 原理与加解密 · 分组模式 · AEAD · ChaCha20-Poly1305     |
| 🧂 口令与密钥派生 | PBKDF2 · bcrypt · scrypt · Argon2 · HKDF                              |
| 🤝 密钥交换       | Diffie-Hellman · X25519                                               |
| 🔑 RSA            | 原理 · 密钥对 · OAEP 加解密 · PSS 签名                                |
| ➰ 椭圆曲线与签名 | 曲线入门 · ECDSA · secp256k1 · Ed25519                                |
| 🇨🇳 国密算法       | SM2 · SM3 · SM4                                                       |
| 🌐 协议与应用     | 混合加密 · X.509 · TLS 1.3 · JWT · HOTP/TOTP · Signal 双棘轮          |
| ⚛️ 后量子密码     | 量子威胁 · 格与 LWE · ML-KEM · ML-DSA / SLH-DSA · 迁移路线            |
| 🧪 前沿密码学     | 承诺 · Merkle 树 · Shamir 秘密分享 · 零知识证明 · 同态加密 · 多方计算 |

所有算法都在浏览器本地运行，输入的数据不会离开本机。

## 本地开发

```bash
npm install
```

```bash
npm start
```

```bash
npm run docs:build
```

> 项目基于 dumi 1（webpack 4）。Node 17 及以上需要先设置 `NODE_OPTIONS=--openssl-legacy-provider`，CI 使用 Node 16。

## 如何新增一页

1. 在 `src/playground/<板块>/` 下写 `xxx.md`，图解与工具组件写在同目录的 `.tsx` 里
2. 在该板块的 `manifest.tsx` 登记，Markdown 中用 `<Fig name="板块/键名"></Fig>`、`<Tool name="板块/键名"></Tool>` 引用
3. 在 `.umirc.ts` 的 `playgroundMenu` 里把页面挂到侧边栏
4. 图解与表单的基础组件、亮/暗主题配色都在 `src/kit`

## 桌面版 CryptoBox

- Github: https://github.com/istommao/CryptoBox
- Download: https://github.com/istommao/CryptoBox/releases

![cryptobox](https://github.com/istommao/CryptoBox/raw/main/screenshot.png)
