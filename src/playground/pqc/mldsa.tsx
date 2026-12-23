import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ml_dsa44, ml_dsa65, ml_dsa87 } from '@noble/post-quantum/ml-dsa';
import { slh_dsa_sha2_128f } from '@noble/post-quantum/slh-dsa';
import {
  Figure,
  Box,
  Txt,
  G,
  Panel,
  Row,
  Field,
  TextIn,
  Seg,
  Btn,
  Out,
  KV,
  Note,
  Err,
  utf8,
  toHex,
  short,
} from '../../kit';

/** 图解：后量子签名家族 + 尺寸对比 */
export const PqSigFigure = () => {
  const rows: [string, number, number][] = [
    ['Ed25519（经典）', 32, 64],
    ['ML-DSA-44', 1312, 2420],
    ['ML-DSA-65', 1952, 3309],
    ['FN-DSA-512（草案）', 897, 666],
    ['SLH-DSA-128s', 32, 7856],
  ];
  const x0 = 168;
  const scale = 380 / 7856;
  return (
    <Figure
      h={316}
      caption="三条路线各有取舍：ML-DSA 均衡，FN-DSA 签名最小，SLH-DSA 只依赖哈希但签名很大"
    >
      <Box
        x={20}
        y={12}
        w={190}
        h={54}
        tone="public"
        title="ML-DSA"
        sub="格 · FIPS 204 · 通用首选"
      />
      <Box
        x={225}
        y={12}
        w={190}
        h={54}
        tone="hash"
        title="SLH-DSA"
        sub="哈希 · FIPS 205 · 保守备份"
      />
      <Box
        x={430}
        y={12}
        w={190}
        h={54}
        tone="key"
        title="FN-DSA"
        sub="格 · FIPS 206 草案 · 签名小"
      />

      <G tone="public">
        <rect className="ck-shape" x={x0} y={84} width={12} height={12} rx={3} />
      </G>
      <Txt x={x0 + 18} y={95} anchor="start" size={12.5}>
        公钥
      </Txt>
      <G tone="data">
        <rect className="ck-shape" x={x0 + 62} y={84} width={12} height={12} rx={3} />
      </G>
      <Txt x={x0 + 80} y={95} anchor="start" size={12.5}>
        签名（单位：字节）
      </Txt>

      {rows.map(([name, pk, sig], i) => {
        const y = 112 + i * 40;
        return (
          <React.Fragment key={name}>
            <Txt x={x0 - 10} y={y + 17} anchor="end" bold={i > 0} muted={i === 0}>
              {name}
            </Txt>
            <G tone="public">
              <rect
                className="ck-shape"
                x={x0}
                y={y}
                width={Math.max(3, pk * scale)}
                height={11}
                rx={3}
              />
            </G>
            <Txt
              x={x0 + Math.max(3, pk * scale) + 6}
              y={y + 10}
              anchor="start"
              size={12}
              mono
              muted
            >
              {pk}
            </Txt>
            <G tone="data">
              <rect
                className="ck-shape"
                x={x0}
                y={y + 15}
                width={Math.max(3, sig * scale)}
                height={11}
                rx={3}
              />
            </G>
            <Txt
              x={x0 + Math.max(3, sig * scale) + 6}
              y={y + 25}
              anchor="start"
              size={12}
              mono
              muted
            >
              {sig}
            </Txt>
          </React.Fragment>
        );
      })}
    </Figure>
  );
};

const ALGOS = {
  'ML-DSA-44': ml_dsa44,
  'ML-DSA-65': ml_dsa65,
  'ML-DSA-87': ml_dsa87,
  'SLH-DSA-128f': slh_dsa_sha2_128f,
};
type Name = keyof typeof ALGOS;

const ms = (t: number) => `${t < 10 ? t.toFixed(1) : t.toFixed(0)} ms`;

type State = {
  name: Name;
  publicKey: Uint8Array;
  secretKey: Uint8Array;
  signed: string;
  sig: Uint8Array;
  tKey: number;
  tSign: number;
};

export const PqSigTool = () => {
  const [name, setName] = useState<Name>('ML-DSA-65');
  const [msg, setMsg] = useState('转账 100 元给 Bob');
  const [st, setSt] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  /** fresh=true 重新生成密钥；否则沿用现有密钥，只对当前消息重新签名 */
  const run = useCallback((algo: Name, text: string, prev: State | null) => {
    setBusy(true);
    setError('');
    // 让"计算中…"先渲染出来，再做耗时计算
    setTimeout(() => {
      try {
        const a = ALGOS[algo];
        let { publicKey, secretKey, tKey } = prev || ({} as State);
        if (!prev) {
          const t0 = performance.now();
          const k = a.keygen();
          tKey = performance.now() - t0;
          publicKey = k.publicKey;
          secretKey = k.secretKey;
        }
        const t1 = performance.now();
        const sig = a.sign(secretKey, utf8(text));
        const tSign = performance.now() - t1;
        setSt({ name: algo, publicKey, secretKey, signed: text, sig, tKey, tSign });
      } catch (e: any) {
        setError(String((e && e.message) || e));
      }
      setBusy(false);
    }, 20);
  }, []);

  // 首次进入、切换算法时：生成密钥并签名
  useEffect(() => {
    setSt(null);
    run(name, msg, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  const verify = useMemo(() => {
    if (!st || st.name !== name) return null;
    const t0 = performance.now();
    let ok = false;
    try {
      ok = ALGOS[name].verify(st.publicKey, utf8(msg), st.sig);
    } catch (e) {
      ok = false;
    }
    return { ok, t: performance.now() - t0 };
  }, [st, msg, name]);

  return (
    <Panel title="后量子签名现场运行" desc="签名后改一改消息，看验签结果">
      <Row>
        <Field label="算法" inline>
          <Seg value={name} onChange={setName} options={Object.keys(ALGOS) as Name[]} />
        </Field>
      </Row>
      <Row>
        <Field label="消息">
          <TextIn value={msg} onChange={setMsg} />
        </Field>
        <Btn disabled={busy || !st} onClick={() => run(name, msg, st)}>
          对当前消息签名
        </Btn>
        <Btn ghost disabled={busy} onClick={() => run(name, msg, null)}>
          换一对密钥
        </Btn>
      </Row>
      <Err>{error}</Err>
      {busy && !st && <Note>计算中…</Note>}
      {st && st.name === name && (
        <>
          <KV
            items={[
              ['公钥', `${st.publicKey.length} 字节 · ${short(toHex(st.publicKey), 16, 8)}`],
              ['私钥', `${st.secretKey.length} 字节`],
              ['签名', `${st.sig.length} 字节 · ${short(toHex(st.sig), 16, 8)}`],
              ['被签名的消息', st.signed],
            ]}
          />
          <Note>
            KeyGen {ms(st.tKey)} · Sign {ms(st.tSign)}
            {verify && <> · Verify {ms(verify.t)}</>}
          </Note>
          {verify && (
            <Out
              copy={false}
              mono={false}
              tone={verify.ok ? 'public' : 'secret'}
              value={
                verify.ok
                  ? '✅ 验签通过：消息确实由私钥持有者签发，且一个字都没被改过。'
                  : '❌ 验签失败：当前消息与签名时的不一致（哪怕只改一个字符）。'
              }
            />
          )}
        </>
      )}
    </Panel>
  );
};
