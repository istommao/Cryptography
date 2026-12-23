import React, { useEffect, useRef, useState } from 'react';
import { scryptAsync } from '@noble/hashes/scrypt';
import { argon2idAsync, argon2iAsync, argon2dAsync } from '@noble/hashes/argon2';
// @ts-ignore
import bcrypt from 'bcryptjs';
import {
  Panel,
  Row,
  Field,
  TextIn,
  NumIn,
  Range,
  Seg,
  Btn,
  Out,
  Note,
  Err,
  Tag,
  KV,
  useAsync,
  utf8,
  toHex,
  toB64,
} from '../../kit';

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const fmtMs = (ms: number) => (ms < 1000 ? `${ms.toFixed(0)} ms` : `${(ms / 1000).toFixed(2)} 秒`);
const fmtBytes = (n: number) =>
  n >= 1 << 30
    ? `${(n / (1 << 30)).toFixed(2)} GiB`
    : n >= 1 << 20
    ? `${(n / (1 << 20)).toFixed(n >= 10 * (1 << 20) ? 0 : 1)} MiB`
    : `${(n / 1024).toFixed(0)} KiB`;

/** 按钮触发的慢任务：返回 [状态, 触发函数]；挂载时自动跑一次 */
function useJob<T>(job: () => Promise<T>) {
  const [state, setState] = useState<{ value?: T; ms?: number; error: string; busy: boolean }>({
    error: '',
    busy: false,
  });
  const seq = useRef(0);
  const jobRef = useRef(job);
  jobRef.current = job;
  const run = () => {
    const id = ++seq.current;
    setState((s) => ({ ...s, busy: true, error: '' }));
    // 先让"计算中"渲染出来，再开始吃 CPU
    setTimeout(() => {
      const t0 = now();
      Promise.resolve()
        .then(() => jobRef.current())
        .then(
          (value) =>
            id === seq.current && setState({ value, ms: now() - t0, error: '', busy: false }),
          (e) =>
            id === seq.current && setState({ error: String((e && e.message) || e), busy: false }),
        );
    }, 30);
  };
  useEffect(() => {
    run();
    return () => {
      seq.current = -1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [state, run] as const;
}

// ───────────────────────── PBKDF2 ─────────────────────────

export const Pbkdf2Tool = () => {
  const [pw, setPw] = useState('correct horse battery staple');
  const [salt, setSalt] = useState('a1b2c3d4e5f60718');
  const [iter, setIter] = useState(600000);
  const [hash, setHash] = useState('SHA-256');

  const { value, error, loading } = useAsync(async () => {
    const t0 = now();
    const key = await crypto.subtle.importKey('raw', utf8(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: utf8(salt), iterations: Math.max(1, Math.floor(iter)), hash },
      key,
      256,
    );
    return { hex: toHex(bits), ms: now() - t0 };
  }, [pw, salt, iter, hash]);

  return (
    <Panel title="PBKDF2" desc="浏览器原生 WebCrypto 实时派生 256 位密钥">
      <Row>
        <Field label="口令">
          <TextIn value={pw} onChange={setPw} />
        </Field>
        <Field label="盐 salt" hint="每个用户随机生成，至少 16 字节">
          <TextIn value={salt} onChange={setSalt} mono />
        </Field>
      </Row>
      <Row>
        <Field label="哈希" inline>
          <Seg value={hash} onChange={setHash} options={['SHA-256', 'SHA-512', 'SHA-1']} />
        </Field>
        <Field label="迭代次数 c" inline>
          <NumIn value={iter} onChange={setIter} min={1} max={5000000} step={1000} />
        </Field>
        <Field inline>
          <Seg
            value={iter}
            onChange={setIter}
            options={[
              { value: 1, label: '1' },
              { value: 1000, label: '1 千' },
              { value: 600000, label: '60 万' },
              { value: 2000000, label: '200 万' },
            ]}
          />
        </Field>
      </Row>
      <Field
        label="派生密钥（十六进制）"
        hint={value ? <Tag tone="key">耗时 {fmtMs(value.ms)}</Tag> : loading ? '计算中…' : ''}
      >
        <Out value={value ? value.hex : ''} tone="key" placeholder={loading ? '计算中…' : '—'} />
      </Field>
      <Err>{error}</Err>
      <Note>
        把迭代次数从 1 调到 60 万，感受一下耗时的变化 —— 这段时间就是攻击者每猜一个口令要付的代价。
      </Note>
    </Panel>
  );
};

// ───────────────────────── bcrypt ─────────────────────────

export const BcryptTool = () => {
  const [pw, setPw] = useState('hunter2');
  const [cost, setCost] = useState(10);
  const [guess, setGuess] = useState('hunter2');
  const [state, run] = useJob(async () => (await bcrypt.hash(pw, cost)) as string);
  const [check, setCheck] = useState<{ ok?: boolean; ms?: number; busy: boolean }>({ busy: false });

  // 哈希变化后，之前的校验结论作废
  useEffect(() => setCheck({ busy: false }), [state.value]);

  const verify = () => {
    if (!state.value) return;
    setCheck({ busy: true });
    const t0 = now();
    (bcrypt.compare(guess, state.value) as Promise<boolean>).then(
      (ok) => setCheck({ ok, ms: now() - t0, busy: false }),
      () => setCheck({ ok: false, busy: false }),
    );
  };

  const tooLong = utf8(pw).length > 72;

  return (
    <Panel title="bcrypt" desc="cost 每加 1，计算量翻一倍">
      <Row>
        <Field label="口令">
          <TextIn value={pw} onChange={setPw} />
        </Field>
        <Field label="代价 cost" hint={`2^${cost} = ${(2 ** cost).toLocaleString()} 轮`}>
          <Range value={cost} onChange={setCost} min={4} max={14} />
        </Field>
        <Field inline>
          <Btn onClick={run} disabled={state.busy}>
            {state.busy ? '计算中…' : '生成哈希'}
          </Btn>
        </Field>
      </Row>
      {tooLong && <Err>口令超过 72 字节，bcrypt 会把后面的部分直接丢弃！</Err>}
      <Field
        label="bcrypt 哈希（每次的盐都是随机的，所以每次结果都不同）"
        hint={state.ms != null ? <Tag tone="key">耗时 {fmtMs(state.ms)}</Tag> : ''}
      >
        <Out value={state.value || ''} tone="hash" placeholder={state.busy ? '计算中…' : '—'} />
      </Field>
      <Err>{state.error}</Err>
      <Row>
        <Field label="登录校验：输入口令">
          <TextIn value={guess} onChange={setGuess} />
        </Field>
        <Field inline>
          <Btn ghost onClick={verify} disabled={check.busy || !state.value}>
            {check.busy ? '校验中…' : '校验'}
          </Btn>
        </Field>
      </Row>
      {check.ok != null && (
        <Out
          mono={false}
          copy={false}
          tone={check.ok ? 'public' : 'secret'}
          value={
            (check.ok ? '✅ 口令正确' : '❌ 口令错误') +
            (check.ms != null ? `（校验同样耗时 ${fmtMs(check.ms)}）` : '')
          }
        />
      )}
      <Note>
        校验时从哈希串里读出盐和 cost，重新算一遍再比对 —— 所以数据库只需要存这一个字符串。
      </Note>
    </Panel>
  );
};

// ───────────────────────── scrypt ─────────────────────────

export const ScryptTool = () => {
  const [pw, setPw] = useState('correct horse battery staple');
  const [salt, setSalt] = useState('a1b2c3d4e5f60718');
  const [logN, setLogN] = useState(15);
  const [r, setR] = useState(8);
  const [p, setP] = useState(1);
  const mem = 128 * 2 ** logN * r;
  const [state, run] = useJob(async () =>
    toHex(
      await scryptAsync(utf8(pw), utf8(salt), {
        N: 2 ** logN,
        r,
        p,
        dkLen: 32,
        maxmem: 2 ** 31,
      }),
    ),
  );
  return (
    <Panel title="scrypt" desc="调大 N，看内存和耗时一起涨">
      <Row>
        <Field label="口令">
          <TextIn value={pw} onChange={setPw} />
        </Field>
        <Field label="盐 salt">
          <TextIn value={salt} onChange={setSalt} mono />
        </Field>
      </Row>
      <Field label="N（CPU / 内存代价）" hint={`2^${logN} = ${(2 ** logN).toLocaleString()}`}>
        <Range value={logN} onChange={setLogN} min={10} max={18} format={(v) => `2^${v}`} />
      </Field>
      <Row align="center">
        <Field label="r（块大小）" inline>
          <NumIn value={r} onChange={setR} min={1} max={16} />
        </Field>
        <Field label="p（并行度）" inline>
          <NumIn value={p} onChange={setP} min={1} max={8} />
        </Field>
        <Btn onClick={run} disabled={state.busy}>
          {state.busy ? '计算中…' : '派生密钥'}
        </Btn>
      </Row>
      <Row align="center">
        <Tag tone="data">内存 ≈ 128 × N × r = {fmtBytes(mem)}</Tag>
        {state.ms != null && <Tag tone="key">耗时 {fmtMs(state.ms)}</Tag>}
      </Row>
      <Field label="派生密钥（32 字节）">
        <Out value={state.value || ''} tone="key" placeholder={state.busy ? '计算中…' : '—'} />
      </Field>
      <Err>{state.error}</Err>
      <Note>
        OWASP 推荐的生产参数：N = 2^17、r = 8、p = 1（约 128 MiB）。纯 JavaScript
        实现比原生库慢，耗时仅供感受趋势。
      </Note>
    </Panel>
  );
};

// ───────────────────────── Argon2 ─────────────────────────

const ARGON: Record<string, any> = {
  argon2id: argon2idAsync,
  argon2i: argon2iAsync,
  argon2d: argon2dAsync,
};
const b64NoPad = (b: Uint8Array) => toB64(b).replace(/=+$/, '');

export const Argon2Tool = () => {
  const [pw, setPw] = useState('correct horse battery staple');
  const [salt, setSalt] = useState('a1b2c3d4e5f60718');
  const [variant, setVariant] = useState('argon2id');
  const [m, setM] = useState(19);
  const [t, setT] = useState(2);
  const [p, setP] = useState(1);
  const [state, run] = useJob(async () => {
    const s = utf8(salt);
    if (s.length < 8) throw new Error('盐至少需要 8 字节');
    const mKiB = m * 1024;
    const out: Uint8Array = await ARGON[variant](utf8(pw), s, { m: mKiB, t, p, dkLen: 32 });
    return {
      hex: toHex(out),
      phc: `$${variant}$v=19$m=${mKiB},t=${t},p=${p}$${b64NoPad(s)}$${b64NoPad(out)}`,
    };
  });
  return (
    <Panel title="Argon2" desc="三个旋钮：内存 m、遍数 t、并行度 p">
      <Row>
        <Field label="口令">
          <TextIn value={pw} onChange={setPw} />
        </Field>
        <Field label="盐 salt" hint="至少 8 字节，建议 16 字节随机">
          <TextIn value={salt} onChange={setSalt} mono />
        </Field>
      </Row>
      <Row>
        <Field label="变体" inline>
          <Seg
            value={variant}
            onChange={setVariant}
            options={[
              { value: 'argon2id', label: 'Argon2id' },
              { value: 'argon2i', label: 'Argon2i' },
              { value: 'argon2d', label: 'Argon2d' },
            ]}
          />
        </Field>
        <Field label="内存 m" hint="MiB">
          <Range value={m} onChange={setM} min={1} max={64} format={(v) => `${v} MiB`} />
        </Field>
      </Row>
      <Row align="center">
        <Field label="遍数 t" inline>
          <NumIn value={t} onChange={setT} min={1} max={10} />
        </Field>
        <Field label="并行度 p" inline>
          <NumIn value={p} onChange={setP} min={1} max={8} />
        </Field>
        <Btn onClick={run} disabled={state.busy}>
          {state.busy ? '计算中…' : '计算哈希'}
        </Btn>
        {state.ms != null && <Tag tone="key">耗时 {fmtMs(state.ms)}</Tag>}
      </Row>
      <Err>{state.error}</Err>
      {state.value && (
        <KV
          items={[
            ['哈希（32 字节）', state.value.hex],
            ['存库格式（PHC）', state.value.phc],
          ]}
        />
      )}
      <Note>
        默认值就是 OWASP 的最低推荐：Argon2id，m = 19 MiB、t = 2、p = 1。纯 JavaScript
        实现比原生库慢好几倍，服务器上请用 libsodium / argon2 原生绑定。
      </Note>
    </Panel>
  );
};
