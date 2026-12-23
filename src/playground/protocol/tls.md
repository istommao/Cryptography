---
title: TLS 1.3 握手
---

# TLS 1.3 握手 TLS Handshake

> 地址栏里的小锁 🔒 背后就是 TLS：先用一次握手**确认对方身份、协商出密钥**，之后的数据全部加密传输。

<Status level="ok">新系统一律用 TLS 1.3（RFC 8446）；1.2 仅作兼容，1.1 及更早已废弃。</Status>

<Fig name="protocol/tls-handshake"></Fig>

## 握手做了三件事

- **协商密钥**：双方各出一把临时公钥（`key_share`），算出共享秘密
- **验证身份**：服务器出示证书，并对握手记录签名
- **防篡改**：`Finished` 校验整个握手过程没被动过

<Fig name="protocol/tls-roles"></Fig>

<Tool name="protocol/tls-suite"></Tool>

## 版本现状

| 版本          | 状态 | 说明                                         |
| ------------- | ---- | -------------------------------------------- |
| SSL 2.0 / 3.0 | ⛔   | 漏洞百出，早已禁用                           |
| TLS 1.0 / 1.1 | ⛔   | 2021 年被 RFC 8996 正式废弃                  |
| TLS 1.2       | ⚠️   | 只保留 ECDHE + AEAD 套件                     |
| TLS 1.3       | ✅   | 握手只要 1-RTT，强制前向保密，删光了老旧算法 |

## 后量子已经上线

- 2026-08 **RFC 10024** 标准化混合密钥交换 `X25519MLKEM768`
- Chrome 131+ / Firefox 132+ / Safari 26 默认启用
- 代价：客户端的 `key_share` 从 32 字节涨到 1216 字节

```bash
# 看看握手协商出了什么
openssl s_client -connect example.com:443 -tls1_3 -brief </dev/null
```

```nginx
ssl_protocols TLSv1.2 TLSv1.3;   # Nginx：只开 1.2 和 1.3
```

👉 下一步：登录之后的"通行证" [JWT](/playground/protocol/jwt)。
