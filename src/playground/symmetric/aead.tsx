import React, { useMemo, useState } from 'react';
import { gcm } from '@noble/ciphers/aes';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Dot,
  Panel,
  Field,
  TextIn,
  Seg,
  Btn,
  Out,
  Cols,
  Col,
  Note,
  Err,
  utf8,
  fromUtf8,
  toHex,
  fromHex,
  randomBytes,
} from '../../kit';
import './symmetric.less';

/** 图解：AEAD 的输入与输出 */
export const AeadFigure = () => (
  <Figure h={236} caption="AEAD = 加密 + 认证一步完成：既看不懂，也改不了">
    <Box x={20} y={16} w={160} h={34} tone="key" title="🔑 密钥 Key" size={14} />
    <Box x={20} y={60} w={160} h={34} title="Nonce 一次一用" size={14} />
    <Box x={20} y={104} w={160} h={34} tone="data" title="明文 Plaintext" size={14} />
    <Box
      x={20}
      y={148}
      w={160}
      h={44}
      tone="muted"
      title="附加数据 AAD"
      sub="不加密，但防篡改"
      size={14}
    />

    <Box x={260} y={58} w={120} h={92} tone="primary" title="AEAD" sub="加密 + 认证" />
    <Arrow x1={182} y1={33} x2={258} y2={78} />
    <Arrow x1={182} y1={77} x2={258} y2={94} />
    <Arrow x1={182} y1={121} x2={258} y2={112} />
    <Arrow x1={182} y1={170} x2={258} y2={130} />

    <Arrow x1={382} y1={90} x2={458} y2={74} />
    <Arrow x1={382} y1={118} x2={458} y2={136} />
    <Box x={460} y={52} w={160} h={40} tone="cipher" title="密文 Ciphertext" size={14} />
    <Box x={460} y={116} w={160} h={44} tone="hash" title="认证标签 Tag" sub="16 字节" size={14} />

    <Txt x={320} y={222} muted size={12.5}>
      解密时先验标签：密钥、nonce、密文、AAD 任何一处对不上 → 直接拒绝，不吐出任何明文
    </Txt>
  </Figure>
);

/** 图解：nonce 重用为何致命 */
export const NonceReuseFigure = () => (
  <Figure
    h={132}
    caption="同一把密钥 + 同一个 nonce → 同一段密钥流。两份密文一异或，密钥流就被抵消了"
  >
    <Box x={24} y={16} w={230} h={36} tone="cipher" title="C₁ = P₁ ⊕ 密钥流" size={14} />
    <Box x={24} y={76} w={230} h={36} tone="cipher" title="C₂ = P₂ ⊕ 密钥流" size={14} />
    <Arrow x1={256} y1={34} x2={297} y2={57} />
    <Arrow x1={256} y1={94} x2={297} y2={71} />
    <Dot x={310} y={64} r={13} title="+" size={18} />
    <Arrow x1={325} y1={64} x2={358} y2={64} />
    <Box
      x={360}
      y={36}
      w={256}
      h={56}
      tone="secret"
      title="C₁ ⊕ C₂ = P₁ ⊕ P₂"
      sub="明文之间的关系直接泄露"
    />
  </Figure>
);

type Tamper = 'none' | 'ct' | 'aad' | 'tag';

/** 工具：AES-256-GCM，篡改任意一处都会被发现 */
export const AeadTool = () => {
  const [key, setKey] = useState(() => toHex(randomBytes(32)));
  const [nonce, setNonce] = useState(() => toHex(randomBytes(12)));
  const [plain, setPlain] = useState('转账 100 元给 Bob');
  const [aad, setAad] = useState('msg-id: 42');
  const [tamper, setTamper] = useState<Tamper>('none');

  const res = useMemo(() => {
    try {
      const k = fromHex(key);
      const n = fromHex(nonce);
      if (k.length !== 32) throw new Error('密钥需要 32 字节（64 个十六进制字符）');
      if (n.length !== 12) throw new Error('Nonce 需要 12 字节（24 个十六进制字符）');
      const sealed = gcm(k, n, utf8(aad)).encrypt(utf8(plain));
      const ct = sealed.slice(0, sealed.length - 16);
      const tag = sealed.slice(sealed.length - 16);

      // 接收方收到的数据（可能被中间人动过手脚）
      const ct2 = ct.slice();
      const tag2 = tag.slice();
      let aad2 = aad;
      if (tamper === 'ct' && ct2.length) ct2[0] ^= 1;
      if (tamper === 'tag') tag2[0] ^= 1;
      if (tamper === 'aad') aad2 = aad + '!';
      const got = new Uint8Array(ct2.length + 16);
      got.set(ct2);
      got.set(tag2, ct2.length);
      let opened = '';
      let fail = '';
      try {
        opened = fromUtf8(gcm(k, n, utf8(aad2)).decrypt(got));
      } catch (e) {
        fail = '认证失败：标签对不上，数据被改过 —— 拒绝解密';
      }
      return {
        ct: toHex(ct),
        tag: toHex(tag),
        ct2: toHex(ct2),
        tag2: toHex(tag2),
        aad2,
        opened,
        fail,
        err: '',
      };
    } catch (e: any) {
      return {
        ct: '',
        tag: '',
        ct2: '',
        tag2: '',
        aad2: '',
        opened: '',
        fail: '',
        err: String(e.message || e),
      };
    }
  }, [key, nonce, plain, aad, tamper]);

  return (
    <Panel title="AES-256-GCM" desc="扮演中间人：改动任何一个比特，接收方都会发现">
      <Field label="密钥（32 字节，十六进制）">
        <div className="sym-with-btn">
          <TextIn value={key} onChange={setKey} mono />
          <Btn ghost onClick={() => setKey(toHex(randomBytes(32)))}>
            随机
          </Btn>
        </div>
      </Field>
      <Field label="Nonce（12 字节，十六进制）" hint="同一把密钥下绝不能重复">
        <div className="sym-with-btn">
          <TextIn value={nonce} onChange={setNonce} mono />
          <Btn ghost onClick={() => setNonce(toHex(randomBytes(12)))}>
            随机
          </Btn>
        </div>
      </Field>
      <Err>{res.err}</Err>
      <Cols>
        <Col title="👩 发送方" tone="data">
          <Field label="明文">
            <TextIn value={plain} onChange={setPlain} rows={2} />
          </Field>
          <Field label="附加数据 AAD（明文传输）">
            <TextIn value={aad} onChange={setAad} />
          </Field>
          <Field label="密文">
            <Out value={res.ct} tone="cipher" />
          </Field>
          <Field label="认证标签 Tag">
            <Out value={res.tag} tone="hash" />
          </Field>
        </Col>
        <Col title="👨 接收方" tone="data">
          <Field label="🕵️ 中间人在路上动了手脚">
            <Seg
              value={tamper}
              onChange={setTamper}
              options={[
                { value: 'none', label: '没动' },
                { value: 'ct', label: '改密文' },
                { value: 'aad', label: '改 AAD' },
                { value: 'tag', label: '改标签' },
              ]}
            />
          </Field>
          <Field label="收到的密文">
            <Out value={res.ct2} tone="cipher" copy={false} />
          </Field>
          <Field label="收到的 AAD / Tag">
            <Out value={res.ct ? `${res.aad2}\n${res.tag2}` : ''} copy={false} />
          </Field>
          <Field label="解密结果">
            {res.fail ? (
              <div className="sym-verdict sym-bad">⛔ {res.fail}</div>
            ) : res.ct ? (
              <div className="sym-verdict sym-ok">✅ 验证通过：{res.opened}</div>
            ) : (
              <Out value="" />
            )}
          </Field>
        </Col>
      </Cols>
      <Note>
        这里的"改"都只翻转 1 个比特（改 AAD 是在末尾加一个字符）。没有认证的加密（如裸 CBC /
        CTR）做不到这一点：密文被改了也会照常"解密"出一堆错误数据。
      </Note>
    </Panel>
  );
};
