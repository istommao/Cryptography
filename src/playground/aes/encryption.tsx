import React, { useEffect, useState } from 'react';

import { Button, Input, Radio, Typography, message } from 'antd';

import { AesDecrypt, AesEncrypt, GenerateAESKey } from './key';
import { ByteArrayToHexString, HexStringToUint8Array } from '../ed25519/key';

import { aesGCMEncrypt, aesGCMDecrypt } from './testkey';

const { Title, Paragraph, Text, Link } = Typography;

const { TextArea } = Input;

import { Uint8ToBase64String, Base64StringToUint8 } from '../../utils/codec';

const AesEncryptionApp = () => {
  const [AesIVHex, setAesIVHex] = useState('');

  const [plainText, setPlainText] = useState('');
  const [encodeData, setEncodeData] = useState('');

  const [AESKey, setAESKey] = useState('');

  const [keySize, setKeySize] = useState('256');
  const [AesName, setAesName] = useState('AES-GCM');
  // 当前密钥文本框里的编码：hex 或 base64
  const [keyEncoding, setKeyEncoding] = useState('hex');

  const parseKey = () =>
    keyEncoding === 'base64'
      ? Base64StringToUint8(AESKey.trim())
      : HexStringToUint8Array(AESKey.trim());

  const clickGenerateBase64KeyButton = async () => {
    const exportType = 'base64';
    await clickGenerateKeyButton(exportType);

    UpdateHexIV();
  };

  const clickGenerateHexKeyButton = async () => {
    const exportType = 'hex';
    await clickGenerateKeyButton(exportType);

    UpdateHexIV();
  };

  const generateAesIVHex = (keySize: number) => {
    const iv = crypto.getRandomValues(new Uint8Array(keySize));
    const ivHex = Array.from(iv)
      .map((b) => ('00' + b.toString(16)).slice(-2))
      .join(''); // iv as hex string
    return ivHex;
  };

  const UpdateHexIV = () => {
    let keySize;

    if (AesName == 'AES-CBC') {
      keySize = 16;
    } else if (AesName == 'AES-GCM') {
      keySize = 12;
    } else if (AesName == 'AES-CTR') {
      keySize = 16;
    }

    if (keySize) {
      let ivHex = generateAesIVHex(keySize);

      setAesIVHex(ivHex);
    }
  };

  useEffect(() => {
    if (!AESKey) {
      clickGenerateHexKeyButton();
    }
  });

  // 切换模式后 IV 长度不同（GCM 12 字节，CBC / CTR 16 字节），需要重新生成
  useEffect(() => {
    UpdateHexIV();
  }, [AesName]);

  const clickGenerateKeyButton = async (exportType: string) => {
    const key = await GenerateAESKey(AesName, parseInt(keySize), exportType);
    setAESKey(key);
    setKeyEncoding(exportType);
  };

  const clickAesEncryptButton = async () => {
    try {
      let inputData = new TextEncoder().encode(plainText);
      let key = parseKey();

      let iv = HexStringToUint8Array(AesIVHex.trim());
      let byteData = await AesEncrypt(AesName, key, parseInt(keySize), iv, inputData);

      let result = Uint8ToBase64String(new Uint8Array(byteData));

      setEncodeData(result);
    } catch (e) {
      message.error('Encrypt failed: check key / IV length');
    }
  };

  const clickAesDecryptButton = async () => {
    try {
      // 密文框里是 base64（与加密输出一致）
      let inputData = Base64StringToUint8(encodeData.trim());
      let key = parseKey();

      let iv = HexStringToUint8Array(AesIVHex.trim());
      let byteData = await AesDecrypt(AesName, key, parseInt(keySize), iv, inputData);

      let text = new TextDecoder().decode(byteData);
      setPlainText(text);
    } catch (e) {
      message.error('Decrypt failed: wrong key / IV, or the ciphertext was modified');
    }
  };

  return (
    <div>
      <Paragraph>
        <Text>Key:</Text>
        <TextArea showCount value={AESKey} onChange={(e) => setAESKey(e.target.value)} />
        <Text>IV (hex):</Text>
        <TextArea showCount value={AesIVHex} onChange={(e) => setAesIVHex(e.target.value)} />
      </Paragraph>
      <Paragraph>
        <Radio.Group value={AesName} onChange={(e) => setAesName(e.target.value)}>
          <Radio.Button value="AES-GCM" checked={true}>
            AES-GCM
          </Radio.Button>
          <Radio.Button value="AES-CTR">AES-CTR</Radio.Button>
          <Radio.Button value="AES-CBC">AES-CBC</Radio.Button>
        </Radio.Group>
      </Paragraph>
      <Paragraph>
        <Radio.Group value={keySize} onChange={(e) => setKeySize(e.target.value)}>
          <Radio.Button value="128">128</Radio.Button>
          <Radio.Button value="192">192</Radio.Button>
          <Radio.Button value="256" checked={true}>
            256
          </Radio.Button>
        </Radio.Group>
      </Paragraph>
      <Paragraph>
        <Button type="primary" onClick={clickGenerateHexKeyButton}>
          hex encode
        </Button>
        &nbsp;&nbsp;
        <Button type="primary" onClick={clickGenerateBase64KeyButton}>
          base64 encode
        </Button>
      </Paragraph>
      <Paragraph>
        <TextArea
          showCount
          value={plainText}
          placeholder="Plain Text"
          onChange={(e) => {
            setPlainText(e.target.value);
          }}
        />
      </Paragraph>
      <Paragraph>
        <Button type="primary" onClick={clickAesEncryptButton}>
          Encrypt
        </Button>
        &nbsp;&nbsp;
        <Button type="primary" onClick={clickAesDecryptButton}>
          decrypt
        </Button>
      </Paragraph>
      <Paragraph>
        <TextArea
          showCount
          value={encodeData}
          placeholder="Ciphertext (base64)"
          onChange={(e) => setEncodeData(e.target.value)}
        />
      </Paragraph>
    </div>
  );
};

export { AesEncryptionApp };
