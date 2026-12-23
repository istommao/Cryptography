import React, { useMemo, useState } from 'react';
import { ml_kem512, ml_kem768, ml_kem1024 } from '@noble/post-quantum/ml-kem';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Actor,
  Panel,
  Row,
  Field,
  Seg,
  Btn,
  Out,
  Cols,
  Col,
  KV,
  Note,
  Err,
  toHex,
  short,
} from '../../kit';

/** 图解：KEM 的三步 */
export const KemFigure = () => (
  <Figure
    h={284}
    caption="KEM（密钥封装）：Bob 用 Alice 的公钥「封装」一把随机密钥，只有 Alice 的私钥能「解封」"
  >
    <Actor x={120} y={36} emoji="👩" name="Alice" tone="secret" />
    <Actor x={520} y={36} emoji="👨" name="Bob" tone="data" />

    <Box x={20} y={92} w={200} h={50} tone="secret" title="① KeyGen" sub="生成公钥 pk、私钥 sk" />
    <Arrow x1={224} y1={112} x2={416} y2={130} tone="public" label="公钥 pk · 1184 字节" />
    <Box
      x={420}
      y={118}
      w={200}
      h={50}
      tone="data"
      title="② Encaps(pk)"
      sub="随机选 K，封装成密文 ct"
    />
    <Arrow x1={416} y1={158} x2={224} y2={178} tone="cipher" label="密文 ct · 1088 字节" />
    <Box
      x={20}
      y={160}
      w={200}
      h={50}
      tone="secret"
      title="③ Decaps(sk, ct)"
      sub="用私钥解出同一个 K"
    />

    <Arrow x1={120} y1={210} x2={120} y2={233} />
    <Arrow x1={520} y1={168} x2={520} y2={233} />
    <Box x={20} y={236} w={200} h={38} tone="key" title="🔑 共享密钥 K" />
    <Box x={420} y={236} w={200} h={38} tone="key" title="🔑 共享密钥 K" />
    <Txt x={320} y={260} muted>
      相同的 32 字节
    </Txt>
  </Figure>
);

const KEMS = {
  'ML-KEM-512': ml_kem512,
  'ML-KEM-768': ml_kem768,
  'ML-KEM-1024': ml_kem1024,
};
type Name = keyof typeof KEMS;

const ms = (t: number) => `${t < 10 ? t.toFixed(1) : t.toFixed(0)} ms`;
const sized = (b: Uint8Array) => (
  <>
    {b.length} 字节
    <br />
    <span style={{ color: 'var(--ck-muted)' }}>{short(toHex(b), 12, 6)}</span>
  </>
);

export const MlkemTool = () => {
  const [name, setName] = useState<Name>('ML-KEM-768');
  const [tamper, setTamper] = useState<'no' | 'yes'>('no');
  const [n, setN] = useState(0);

  const run = useMemo(() => {
    try {
      const kem = KEMS[name];
      const t0 = performance.now();
      const { publicKey, secretKey } = kem.keygen();
      const t1 = performance.now();
      const { cipherText, sharedSecret } = kem.encapsulate(publicKey);
      const t2 = performance.now();
      return { publicKey, secretKey, cipherText, kBob: sharedSecret, tKey: t1 - t0, tEnc: t2 - t1 };
    } catch (e: any) {
      return { error: String((e && e.message) || e) };
    }
  }, [name, n]);

  const dec = useMemo(() => {
    if ('error' in run) return null;
    const ct = run.cipherText.slice();
    if (tamper === 'yes') ct[0] ^= 1;
    const t0 = performance.now();
    const kAlice = KEMS[name].decapsulate(ct, run.secretKey);
    return { kAlice, tDec: performance.now() - t0 };
  }, [run, tamper]);

  if ('error' in run || !dec) {
    return (
      <Panel title="ML-KEM 现场运行">
        <Err>{'error' in run ? run.error : '运行失败'}</Err>
      </Panel>
    );
  }
  const same = toHex(dec.kAlice) === toHex(run.kBob);
  return (
    <Panel title="ML-KEM 现场运行" desc="全部在你的浏览器里完成">
      <Row>
        <Field label="参数集" inline>
          <Seg value={name} onChange={setName} options={Object.keys(KEMS) as Name[]} />
        </Field>
        <Field label="传输中的密文" inline>
          <Seg
            value={tamper}
            onChange={setTamper}
            options={[
              { value: 'no', label: '原样送达' },
              { value: 'yes', label: '被改 1 位' },
            ]}
          />
        </Field>
        <Btn onClick={() => setN(n + 1)}>再来一次</Btn>
      </Row>
      <Cols min={250}>
        <Col title="👩 Alice" tone="secret">
          <KV
            items={[
              ['① 公钥 pk', sized(run.publicKey)],
              ['① 私钥 sk', sized(run.secretKey)],
              ['③ 解出 K', toHex(dec.kAlice)],
            ]}
          />
          <Note>
            KeyGen {ms(run.tKey)} · Decaps {ms(dec.tDec)}
          </Note>
        </Col>
        <Col title="👨 Bob" tone="data">
          <KV
            items={[
              ['② 密文 ct', sized(run.cipherText)],
              ['② 封装的 K', toHex(run.kBob)],
            ]}
          />
          <Note>Encaps {ms(run.tEnc)}</Note>
        </Col>
      </Cols>
      <Out
        copy={false}
        mono={false}
        tone={same ? 'public' : 'secret'}
        value={
          same
            ? '✅ 双方得到相同的 32 字节共享密钥，可以拿去做 AES-GCM / ChaCha20 的密钥了。'
            : '❌ 密文被篡改：解封装不会报错，而是给出一把完全不同的密钥（隐式拒绝），后续解密自然失败。'
        }
      />
    </Panel>
  );
};
