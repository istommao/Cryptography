import React, { useMemo, useState } from 'react';
import { chacha20poly1305, xchacha20poly1305 } from '@noble/ciphers/chacha';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Panel,
  Row,
  Field,
  TextIn,
  Seg,
  Btn,
  Out,
  Note,
  Err,
  utf8,
  fromUtf8,
  toHex,
  fromHex,
  randomBytes,
} from '../../kit';
import './symmetric.less';

/** 图解：ChaCha20 的 4×4 状态 + ARX */
export const ChaChaFigure = () => {
  const cw = 62;
  const ch = 34;
  const cells: [string, 'plain' | 'key' | 'data' | 'public'][] = [
    ['expa', 'plain'],
    ['nd 3', 'plain'],
    ['2-by', 'plain'],
    ['te k', 'plain'],
    ...Array.from({ length: 8 }, () => ['密钥', 'key'] as [string, 'key']),
    ['计数器', 'data'],
    ['nonce', 'public'],
    ['nonce', 'public'],
    ['nonce', 'public'],
  ];
  const ops: [string, string][] = [
    ['⊞  Add', '32 位加法'],
    ['⋘  Rotate', '循环左移'],
    ['⊕  XOR', '异或'],
  ];
  return (
    <Figure
      h={306}
      caption="ChaCha20：把 16 个 32 位字反复做“加法 - 移位 - 异或”，搅出 64 字节密钥流"
    >
      <Txt x={152} y={26} bold>
        初始状态：16 个 32 位字
      </Txt>
      {cells.map(([t, tone], i) => (
        <Box
          key={i}
          x={20 + (i % 4) * (cw + 4)}
          y={40 + Math.floor(i / 4) * (ch + 4)}
          w={cw}
          h={ch}
          r={6}
          tone={tone}
          title={t}
          size={13}
          mono={tone !== 'key' && tone !== 'data'}
        />
      ))}
      <Txt x={152} y={210} muted size={12.5}>
        常量 128 位 + 密钥 256 位
      </Txt>
      <Txt x={152} y={228} muted size={12.5}>
        + 计数器 32 位 + nonce 96 位
      </Txt>

      <Txt x={475} y={26} bold>
        Quarter Round 只用三种运算
      </Txt>
      {ops.map(([a, b], i) => (
        <Box key={a} x={340} y={40 + i * 46} w={270} h={36} title={`${a} · ${b}`} size={14} />
      ))}
      <Txt x={475} y={196} mono size={12.5}>
        a += b; d ^= a; d {'<<<'}= 16;
      </Txt>
      <Txt x={475} y={216} muted size={12.5}>
        没有查表 → 天然抗缓存时序攻击
      </Txt>
      <Txt x={475} y={234} muted size={12.5}>
        纯软件就很快，不依赖 AES 指令集
      </Txt>

      <Box x={20} y={256} w={210} h={36} title="20 轮搅拌 + 加回初始状态" size={13.5} />
      <Arrow x1={232} y1={274} x2={268} y2={274} />
      <Box x={270} y={256} w={150} h={36} tone="key" title="64 字节密钥流" size={13.5} />
      <Arrow x1={422} y1={274} x2={458} y2={274} />
      <Box x={460} y={256} w={160} h={36} tone="cipher" title="⊕ 明文 = 密文" size={13.5} />
    </Figure>
  );
};

const ALGOS = {
  chacha: { fn: chacha20poly1305, nonce: 12, label: 'ChaCha20-Poly1305' },
  xchacha: { fn: xchacha20poly1305, nonce: 24, label: 'XChaCha20-Poly1305' },
};

/** 工具：ChaCha20-Poly1305 / XChaCha20-Poly1305 加解密 */
export const ChaChaTool = () => {
  const [algo, setAlgo] = useState<keyof typeof ALGOS>('chacha');
  const [mode, setMode] = useState<'enc' | 'dec'>('enc');
  const [key, setKey] = useState(() => toHex(randomBytes(32)));
  const [nonce, setNonce] = useState(() => toHex(randomBytes(12)));
  const [aad, setAad] = useState('');
  const [plain, setPlain] = useState('Hello, ChaCha20-Poly1305!');
  const [cipher, setCipher] = useState('');
  const spec = ALGOS[algo];

  const res = useMemo(() => {
    try {
      const k = fromHex(key);
      const n = fromHex(nonce);
      if (k.length !== 32) throw new Error('密钥需要 32 字节（64 个十六进制字符）');
      if (n.length !== spec.nonce)
        throw new Error(`Nonce 需要 ${spec.nonce} 字节（${spec.nonce * 2} 个十六进制字符）`);
      const c = spec.fn(k, n, utf8(aad));
      if (mode === 'enc') return { out: toHex(c.encrypt(utf8(plain))), err: '' };
      if (!cipher.trim()) return { out: '', err: '' };
      const data = fromHex(cipher);
      if (data.length < 16) throw new Error('密文至少包含 16 字节的认证标签');
      try {
        return { out: fromUtf8(c.decrypt(data)), err: '' };
      } catch (e) {
        throw new Error('认证失败：密钥 / nonce / AAD 不对，或密文被改动');
      }
    } catch (e: any) {
      return { out: '', err: String(e.message || e) };
    }
  }, [algo, mode, key, nonce, aad, plain, cipher]);

  return (
    <Panel title="ChaCha20-Poly1305" desc="输出 = 密文 ‖ 16 字节 Poly1305 标签">
      <Row>
        <Field label="算法" inline>
          <Seg
            value={algo}
            onChange={(a) => {
              setAlgo(a);
              setNonce(toHex(randomBytes(ALGOS[a].nonce)));
            }}
            options={[
              { value: 'chacha', label: ALGOS.chacha.label },
              { value: 'xchacha', label: ALGOS.xchacha.label },
            ]}
          />
        </Field>
        <Field label="模式" inline>
          <Seg
            value={mode}
            onChange={(m) => {
              if (m === 'dec' && mode === 'enc' && res.out) setCipher(res.out);
              setMode(m);
            }}
            options={[
              { value: 'enc', label: '加密' },
              { value: 'dec', label: '解密' },
            ]}
          />
        </Field>
      </Row>
      <Field label="密钥（32 字节，十六进制）">
        <div className="sym-with-btn">
          <TextIn value={key} onChange={setKey} mono />
          <Btn ghost onClick={() => setKey(toHex(randomBytes(32)))}>
            随机
          </Btn>
        </div>
      </Field>
      <Field
        label={`Nonce（${spec.nonce} 字节，十六进制）`}
        hint={algo === 'xchacha' ? '足够长，可以直接随机生成' : '同一把密钥下不能重复'}
      >
        <div className="sym-with-btn">
          <TextIn value={nonce} onChange={setNonce} mono />
          <Btn ghost onClick={() => setNonce(toHex(randomBytes(spec.nonce)))}>
            随机
          </Btn>
        </div>
      </Field>
      <Field label="附加数据 AAD（可选）">
        <TextIn value={aad} onChange={setAad} placeholder="不加密、但受认证保护的数据，如协议头" />
      </Field>
      {mode === 'enc' ? (
        <Field label="明文">
          <TextIn value={plain} onChange={setPlain} rows={2} />
        </Field>
      ) : (
        <Field label="密文 ‖ 标签（十六进制）">
          <TextIn value={cipher} onChange={setCipher} rows={3} mono />
        </Field>
      )}
      <Err>{res.err}</Err>
      <Field label={mode === 'enc' ? '密文 ‖ 标签（十六进制）' : '明文'}>
        <Out value={res.out} tone={mode === 'enc' ? 'cipher' : 'data'} mono={mode === 'enc'} />
      </Field>
      <Note>切到"解密"会自动带上刚才的密文；改掉其中任意一个字符试试。</Note>
    </Panel>
  );
};
