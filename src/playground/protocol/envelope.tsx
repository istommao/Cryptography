import React, { useEffect, useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  G,
  Panel,
  Field,
  TextIn,
  Btn,
  Out,
  Cols,
  Col,
  Seg,
  Note,
  Err,
  useAsync,
  utf8,
  fromUtf8,
  toHex,
  short,
  randomBytes,
} from '../../kit';

/** 图解：对称加密管数据，公钥算法只管那把会话密钥 */
export const EnvelopeFigure = () => (
  <Figure h={286} caption="对称算法快，负责加密数据；公钥算法慢，只负责保护那把一次性的会话密钥">
    <G tone="muted" dashed>
      <rect className="ck-shape" x={456} y={12} width={170} height={262} rx={12} />
    </G>
    <Txt x={541} y={138} bold>
      ✉️ 数字信封
    </Txt>
    <Txt x={541} y={158} muted size={12.5}>
      两样一起发给接收方
    </Txt>

    <Box x={16} y={28} w={144} h={50} tone="data" title="📄 明文" sub="任意大小" />
    <Arrow x1={160} y1={53} x2={240} y2={53} />
    <Box x={240} y={28} w={160} h={50} title="对称加密" sub="AES-GCM · 快" />
    <Arrow x1={400} y1={53} x2={470} y2={53} />
    <Box x={470} y={28} w={142} h={50} tone="cipher" title="密文" />

    <Arrow x1={320} y1={118} x2={320} y2={80} label="加密数据" dx={38} dy={4} />
    <Box x={240} y={118} w={160} h={50} tone="key" title="🔑 会话密钥" sub="随机生成 · 用完即弃" />
    <Arrow x1={320} y1={168} x2={320} y2={206} label="被封装" dx={32} dy={4} />

    <Box x={16} y={208} w={144} h={50} tone="public" title="接收方公钥" sub="公开" />
    <Arrow x1={160} y1={233} x2={240} y2={233} />
    <Box x={240} y={208} w={160} h={50} title="公钥封装" sub="ECDH / ML-KEM · 慢" />
    <Arrow x1={400} y1={233} x2={470} y2={233} />
    <Box x={470} y={208} w={142} h={50} tone="cipher" title="封装的密钥" sub="只有私钥能解" />
  </Figure>
);

// ───────────────────────── 工具：ECIES 思路的现场演示 ─────────────────────────

const EC = { name: 'ECDH', namedCurve: 'P-256' };
const INFO = utf8('crypto-playground envelope demo');

/** ECDH 共享秘密 → HKDF-SHA256 → AES-256-GCM 密钥 */
async function deriveAesKey(shared: ArrayBuffer, ephPub: Uint8Array) {
  const ikm = await crypto.subtle.importKey('raw', shared, 'HKDF', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: ephPub, info: INFO },
    ikm,
    256,
  );
  const aes = await crypto.subtle.importKey('raw', bits, 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { aes, hex: toHex(bits) };
}

/** 发送方：只需要接收方的公钥 */
async function seal(recipientPub: Uint8Array, message: string) {
  const pub = await crypto.subtle.importKey('raw', recipientPub, EC, false, []);
  const eph = await crypto.subtle.generateKey(EC, true, ['deriveBits']);
  const shared = await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, eph.privateKey, 256);
  const ephPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const key = await deriveAesKey(shared, ephPub);
  const iv = randomBytes(12);
  const ct = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key.aes, utf8(message)),
  );
  return { ephPub, iv, ct, keyHex: key.hex };
}

/** 接收方：用自己的私钥 + 信封里的临时公钥，算出同一把会话密钥 */
async function open(priv: CryptoKey, ephPub: Uint8Array, iv: Uint8Array, ct: Uint8Array) {
  const pub = await crypto.subtle.importKey('raw', ephPub, EC, false, []);
  const shared = await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, priv, 256);
  const key = await deriveAesKey(shared, ephPub);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key.aes, ct);
  return { text: fromUtf8(new Uint8Array(pt)), keyHex: key.hex };
}

export const EnvelopeTool = () => {
  const [kp, setKp] = useState<{ priv: CryptoKey; pub: Uint8Array } | null>(null);
  const [gen, setGen] = useState(0);
  const [msg, setMsg] = useState('今晚 8 点，老地方见 🤫');
  const [tamper, setTamper] = useState<'no' | 'yes'>('no');
  const [initErr, setInitErr] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const pair = await crypto.subtle.generateKey(EC, false, ['deriveBits']);
        const pub = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
        if (alive) setKp({ priv: pair.privateKey, pub });
      } catch (e: any) {
        if (alive) setInitErr(String((e && e.message) || e));
      }
    })();
    return () => {
      alive = false;
    };
  }, [gen]);

  const { value, error } = useAsync(async () => {
    if (!kp) return undefined;
    const sealed = await seal(kp.pub, msg);
    const sent = sealed.ct.slice();
    if (tamper === 'yes') sent[0] ^= 1;
    let opened: { text: string; keyHex: string } | null = null;
    try {
      opened = await open(kp.priv, sealed.ephPub, sealed.iv, sent);
    } catch (e) {
      opened = null;
    }
    return { sealed, sent, opened };
  }, [kp, msg, tamper]);

  return (
    <Panel
      title="数字信封"
      desc="ECDH(P-256) + HKDF + AES-256-GCM，全部在浏览器本地用 WebCrypto 完成"
    >
      <Err>{initErr || error}</Err>
      <Cols>
        <Col title="📥 接收方 Bob" tone="public">
          <Field label="公钥（公开给所有人）">
            <Out tone="public" value={kp ? short(toHex(kp.pub), 28, 12) : ''} />
          </Field>
          <Note>私钥留在本机内存里，设为不可导出。</Note>
          <div>
            <Btn ghost onClick={() => setGen((n) => n + 1)}>
              换一对密钥
            </Btn>
          </div>
        </Col>
        <Col title="📤 发送方 Alice" tone="data">
          <Field label="明文">
            <TextIn value={msg} onChange={setMsg} rows={3} />
          </Field>
          <Note>她只知道 Bob 的公钥，每次加密都现造一对临时密钥。</Note>
        </Col>
      </Cols>

      <Col title="✉️ 信封里装了什么">
        <Field label="临时公钥" hint="65 字节 · 用来让 Bob 算出会话密钥">
          <Out tone="public" value={value ? short(toHex(value.sealed.ephPub), 28, 12) : ''} />
        </Field>
        <Field
          label="密文 + 认证标签"
          hint={value ? `${value.sent.length} 字节 · AES-256-GCM` : ''}
        >
          <Out tone="cipher" value={value ? toHex(value.sent) : ''} />
        </Field>
        <Field label="随机数 IV" hint="12 字节 · 不需要保密">
          <Out value={value ? toHex(value.sealed.iv) : ''} />
        </Field>
      </Col>

      <Field label="传输途中" inline>
        <Seg
          value={tamper}
          onChange={setTamper}
          options={[
            { value: 'no', label: '原样送达' },
            { value: 'yes', label: '被改动 1 bit' },
          ]}
        />
      </Field>

      <Cols>
        <Field label="会话密钥" hint="双方各自算出，从未上过网络">
          <Out tone="key" value={value ? value.sealed.keyHex : ''} />
        </Field>
        <Field label="Bob 解密得到">
          {value && !value.opened ? (
            <Err>解密失败：认证标签对不上 —— AEAD 发现密文被动过手脚</Err>
          ) : (
            <Out tone="data" mono={false} value={value && value.opened ? value.opened.text : ''} />
          )}
        </Field>
      </Cols>
    </Panel>
  );
};
