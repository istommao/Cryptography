---
group:
  title: RSA
title: RSA-OAEP 加解密
order: 2
---

# RSA-OAEP 加解密

> 用**对方的公钥**加密，只有对方的私钥能解开。本页演示使用的是带随机填充的 RSA-OAEP —— 目前唯一推荐的 RSA 加密方式。

<Status level="ok">RSA 加密请只用 OAEP；老旧的 PKCS#1 v1.5 加密填充有 Bleichenbacher 攻击，应当淘汰。</Status>

<Fig name="pubkey/rsa-oaep"></Fig>

## 要点

- **加密用公钥，解密用私钥** —— 和签名正好相反
- OAEP 每次都混入随机数：同一明文加密两次，密文完全不同
- 能加密的数据很短：2048 位密钥 + SHA-256 最多 190 字节
- 所以实际只用它加密一把对称密钥，见 [混合加密](/playground/protocol/envelope)

## 在线演示

```tsx
import React from 'react';
import { RsaEncryptionApp } from 'cryptography';

export default () => <RsaEncryptionApp />;
```

## JavaScript 代码示例（WebCrypto）

```ts
const stringToArrayBuffer = (str: string) => {
  let buf = new ArrayBuffer(str.length);
  let bufView = new Uint8Array(buf);
  for (var i = 0, strLen = str.length; i < strLen; i++) {
    bufView[i] = str.charCodeAt(i);
  }
  return buf;
};

const Base64StringToUint8 = (base64: string) => {
  var binary_string = window.atob(base64);
  var len = binary_string.length;
  var bytes = new Uint8Array(len);
  for (var i = 0; i < len; i++) {
    bytes[i] = binary_string.charCodeAt(i);
  }
  return bytes;
};

const Uint8ToBase64String = (u8a: any) => {
  return btoa(String.fromCharCode.apply(null, u8a));
};

function base64ToBinary(str: string) {
  return atob(str);
}

const GetPubkeyObject = async (
  rsaPublicBase64String: string,
  keySize: number,
  hashMethod: string,
) => {
  let algorithmOptions = {
    name: 'RSA-OAEP',
    modulusLength: keySize,
    publicExponent: new Uint8Array([1, 0, 1]),
    hash: hashMethod,
  };

  const pubKey = await crypto.subtle.importKey(
    'spki',
    stringToArrayBuffer(base64ToBinary(rsaPublicBase64String)),
    algorithmOptions,
    false,
    ['encrypt'],
  );

  return pubKey;
};

const GetPrivatekeyObject = async (
  rsaPrivateBase64String: string,
  keySize: number,
  hashMethod: string,
) => {
  let algorithmOptions = {
    name: 'RSA-OAEP',
    modulusLength: keySize,
    publicExponent: new Uint8Array([1, 0, 1]),
    hash: hashMethod,
  };

  let privKey = await crypto.subtle.importKey(
    'pkcs8',
    stringToArrayBuffer(base64ToBinary(rsaPrivateBase64String)),
    algorithmOptions,
    false,
    ['decrypt'],
  );

  return privKey;
};

const getRsaDecryptData = async (
  privateKeStr: string,
  data: Uint8Array,
  keySize: number,
  hashMethod: string,
) => {
  let privateKeyObj = await GetPrivatekeyObject(privateKeStr, keySize, hashMethod);
  const algorithm = {
    name: 'RSA-OAEP',
  };

  const decryptedBuf = await window.crypto.subtle.decrypt(algorithm, privateKeyObj, data.buffer);

  return decryptedBuf;
};

const getRsaEncryptData = async (
  pubKeyStr: string,
  byteData: Uint8Array,
  keySize: number,
  hashMethod: string,
) => {
  let pubKeyObject = await GetPubkeyObject(pubKeyStr, keySize, hashMethod);

  let encryptedBuf = await crypto.subtle.encrypt(
    {
      name: 'RSA-OAEP',
    },
    pubKeyObject,
    byteData,
  );

  return encryptedBuf;
};
```

### 加密

```ts
let plainText = 'hello RSA';

let result = await getRsaEncryptData(
  pubkey,
  new TextEncoder().encode(plainText),
  parseInt(keySize),
  hashMethod,
);

const b64str = Uint8ToBase64String(new Uint8Array(result));
```

### 解密

```ts
let byteData = Base64StringToUint8(encryptData);

try {
  let result = await getRsaDecryptData(privatekey, byteData, parseInt(keySize), hashMethod);

  let plainText = new TextDecoder().decode(result);
} catch (error) {
  console.error('Decrypt error: ' + error);
}
```

👉 下一步：把 RSA 反过来用 —— [RSA-PSS 签名](/playground/rsa/sign)。
