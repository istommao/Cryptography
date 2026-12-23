import React, { useMemo, useState } from 'react';
// @ts-ignore
import CryptoJS from 'crypto-js';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Dot,
  Panel,
  Row,
  Field,
  TextIn,
  Seg,
  Btn,
  Out,
  Note,
  Err,
  toHex,
  randomBytes,
} from '../../kit';
import './symmetric.less';

/** 图解：Feistel 网络的一轮 */
export const FeistelFigure = () => (
  <Figure h={300} caption="Feistel 网络：每轮只加工一半数据，再左右交换。DES 把这一轮重复 16 次">
    <Box x={150} y={16} w={130} h={36} tone="data" title="L₀ 左 32 位" />
    <Box x={360} y={16} w={130} h={36} tone="data" title="R₀ 右 32 位" />

    <Box x={283} y={60} w={74} h={28} tone="key" title="🔑 K₁" size={13} />
    <Arrow x1={320} y1={90} x2={320} y2={104} tone="key" />
    <Box x={270} y={106} w={100} h={36} title="F 轮函数" />

    {/* R₀ 向下，分一支进 F */}
    <Arrow x1={425} y1={54} x2={425} y2={166} head={false} />
    <Arrow x1={425} y1={124} x2={373} y2={124} />
    {/* L₀ 与 F 的输出异或 */}
    <Arrow x1={215} y1={54} x2={215} y2={108} />
    <Arrow x1={268} y1={124} x2={231} y2={124} />
    <Dot x={215} y={124} r={13} title="+" size={18} />
    <Arrow x1={215} y1={139} x2={215} y2={166} head={false} />

    {/* 左右交换 */}
    <Arrow x1={215} y1={166} x2={430} y2={212} />
    <Arrow x1={425} y1={166} x2={215} y2={212} />
    <Txt x={320} y={178} muted size={12.5}>
      交换
    </Txt>

    <Box x={150} y={216} w={130} h={36} tone="data" title="L₁ = R₀" />
    <Box x={335} y={216} w={190} h={36} tone="cipher" title="R₁ = L₀ ⊕ F(R₀, K₁)" size={14} />

    <Txt x={320} y={282} muted size={12.5}>
      解密用同一套结构，只要把 16 把子密钥倒过来用 —— F 本身不需要可逆
    </Txt>
  </Figure>
);

const ALGOS = {
  DES: { lib: 'DES', keyBytes: 8, label: 'DES（56 位）' },
  '3DES': { lib: 'TripleDES', keyBytes: 24, label: '3DES（168 位）' },
} as const;

/** 工具：DES / 3DES-CBC 加解密（历史演示） */
export const DesTool = () => {
  const [algo, setAlgo] = useState<keyof typeof ALGOS>('DES');
  const [mode, setMode] = useState<'enc' | 'dec'>('enc');
  const [key, setKey] = useState('0123456789abcdef');
  const [iv, setIv] = useState('0001020304050607');
  const [plain, setPlain] = useState('Hello, DES!');
  const [cipher, setCipher] = useState('');
  const spec = ALGOS[algo];

  const pickAlgo = (a: keyof typeof ALGOS) => {
    setAlgo(a);
    setKey(toHex(randomBytes(ALGOS[a].keyBytes)));
  };

  const res = useMemo(() => {
    try {
      const k = key.replace(/\s+/g, '');
      const v = iv.replace(/\s+/g, '');
      if (!new RegExp(`^[0-9a-fA-F]{${spec.keyBytes * 2}}$`).test(k))
        throw new Error(`密钥需要 ${spec.keyBytes} 字节（${spec.keyBytes * 2} 个十六进制字符）`);
      if (!/^[0-9a-fA-F]{16}$/.test(v)) throw new Error('IV 需要 8 字节（16 个十六进制字符）');
      const opt = {
        iv: CryptoJS.enc.Hex.parse(v),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      };
      const K = CryptoJS.enc.Hex.parse(k);
      if (mode === 'enc') {
        return { out: CryptoJS[spec.lib].encrypt(plain, K, opt).ciphertext.toString(), err: '' };
      }
      const c = cipher.replace(/\s+/g, '');
      if (!c) return { out: '', err: '' };
      if (!/^([0-9a-fA-F]{16})+$/.test(c))
        throw new Error('密文应是十六进制，长度为 8 字节的整数倍');
      const p = CryptoJS[spec.lib].decrypt({ ciphertext: CryptoJS.enc.Hex.parse(c) }, K, opt);
      let text = '';
      try {
        text = p.toString(CryptoJS.enc.Utf8);
      } catch (e) {
        /* 解出来不是合法 UTF-8 */
      }
      if (!text) throw new Error('解密失败：密钥 / IV 不对，或密文被改动');
      return { out: text, err: '' };
    } catch (e: any) {
      return { out: '', err: String(e.message || e) };
    }
  }, [algo, mode, key, iv, plain, cipher]);

  return (
    <Panel title="DES / 3DES" desc="CBC 模式 + PKCS#7 填充 —— 仅供了解历史，别用在新系统里">
      <Row>
        <Field label="算法" inline>
          <Seg
            value={algo}
            onChange={pickAlgo}
            options={[
              { value: 'DES', label: ALGOS.DES.label },
              { value: '3DES', label: ALGOS['3DES'].label },
            ]}
          />
        </Field>
        <Field label="模式" inline>
          <Seg
            value={mode}
            onChange={(m) => {
              if (m === 'dec' && res.out && mode === 'enc') setCipher(res.out);
              setMode(m);
            }}
            options={[
              { value: 'enc', label: '加密' },
              { value: 'dec', label: '解密' },
            ]}
          />
        </Field>
      </Row>
      <Field label={`密钥（${spec.keyBytes} 字节，十六进制）`}>
        <div className="sym-with-btn">
          <TextIn value={key} onChange={setKey} mono />
          <Btn ghost onClick={() => setKey(toHex(randomBytes(spec.keyBytes)))}>
            随机
          </Btn>
        </div>
      </Field>
      <Field label="IV（8 字节，十六进制）">
        <div className="sym-with-btn">
          <TextIn value={iv} onChange={setIv} mono />
          <Btn ghost onClick={() => setIv(toHex(randomBytes(8)))}>
            随机
          </Btn>
        </div>
      </Field>
      {mode === 'enc' ? (
        <Field label="明文">
          <TextIn value={plain} onChange={setPlain} rows={2} />
        </Field>
      ) : (
        <Field label="密文（十六进制）">
          <TextIn value={cipher} onChange={setCipher} rows={2} mono />
        </Field>
      )}
      <Err>{res.err}</Err>
      <Field label={mode === 'enc' ? '密文（十六进制）' : '明文'}>
        <Out value={res.out} tone={mode === 'enc' ? 'cipher' : 'data'} mono={mode === 'enc'} />
      </Field>
      <Note>
        DES 的 8 字节密钥里每字节有 1 位校验位，真正起作用的只有 56 位 —— 2⁵⁶
        种可能，专用硬件一两天就能穷举完。
      </Note>
    </Panel>
  );
};
