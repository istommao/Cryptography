import React, { useCallback, useEffect, useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Panel,
  Row,
  Field,
  TextIn,
  Btn,
  Out,
  KV,
  Note,
  Err,
  Tag,
  Tone,
  useAsync,
  utf8,
} from '../../kit';

// ───────────── 数学小工具（BigInt，全部用函数调用，不写字面量） ─────────────
const B0 = BigInt(0);
const B1 = BigInt(1);
const B2 = BigInt(2);

export const modpow = (base: bigint, exp: bigint, m: bigint): bigint => {
  let r = B1;
  let b = ((base % m) + m) % m;
  let e = exp;
  while (e > B0) {
    if (e % B2 === B1) r = (r * b) % m;
    b = (b * b) % m;
    e = e / B2;
  }
  return r;
};

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** 模逆（扩展欧几里得），不存在时返回 0 */
export const modinv = (a: number, m: number): number => {
  let [r0, r1] = [((a % m) + m) % m, m];
  let [s0, s1] = [1, 0];
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1);
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
  }
  return r0 === 1 ? ((s0 % m) + m) % m : 0;
};

export const isPrime = (n: number): boolean => {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};

// ───────────── SVG 上标：<text> 里写 g<Sup>a</Sup> mod p ─────────────
/** 幂：base 的 exp 次方，后面可接 rest（都在同一个 <text> 内） */
export const pow = (base: React.ReactNode, exp: React.ReactNode, rest: React.ReactNode = '') => (
  <>
    {base}
    <tspan dy={-5} style={{ fontSize: '0.74em' }}>
      {exp}
    </tspan>
    <tspan dy={5}>{rest}</tspan>
  </>
);

// ───────────── 图解：单向关系（正向容易 / 反向极难） ─────────────
type Side = { title: React.ReactNode; sub?: React.ReactNode; tone: Tone; note: React.ReactNode };

export const OneWayFigure: React.FC<{
  left: Side;
  right: Side;
  fwd: React.ReactNode;
  back: React.ReactNode;
  caption: React.ReactNode;
}> = ({ left, right, fwd, back, caption }) => (
  <Figure h={150} caption={caption}>
    <Box x={24} y={34} w={216} h={56} tone={left.tone} title={left.title} sub={left.sub} />
    <Box x={400} y={34} w={216} h={56} tone={right.tone} title={right.title} sub={right.sub} />
    <Arrow x1={246} y1={52} x2={394} y2={52} label={fwd} tone="public" />
    <Arrow x1={394} y1={74} x2={246} y2={74} label={back} tone="secret" dashed dy={18} />
    <Txt x={132} y={118} muted size={12.5}>
      {left.note}
    </Txt>
    <Txt x={508} y={118} muted size={12.5}>
      {right.note}
    </Txt>
  </Figure>
);

// ───────────── 图解：签名 / 验签两行流程 ─────────────
type Step = { title: React.ReactNode; sub?: React.ReactNode; tone?: Tone; w: number };

export const SignFlowFigure: React.FC<{
  /** 第一行（签名）的步骤，从"消息 M"之后开始，最后一步是签名本身 */
  steps: Step[];
  signer?: string;
  verifyTitle: React.ReactNode;
  verifySub: React.ReactNode;
  caption: React.ReactNode;
}> = ({ steps, signer = '① 签名：只有私钥持有者能做', verifyTitle, verifySub, caption }) => {
  const all: Step[] = [{ title: '消息 M', tone: 'data', w: 84 }, ...steps];
  const total = all.reduce((n, s) => n + s.w, 0);
  const gap = (600 - total) / (all.length - 1);
  let x = 20;
  return (
    <Figure h={206} caption={caption}>
      <Txt x={20} y={22} anchor="start" bold>
        {signer}
      </Txt>
      {all.map((s, i) => {
        const bx = x;
        x += s.w + gap;
        return (
          <React.Fragment key={i}>
            <Box x={bx} y={34} w={s.w} h={48} tone={s.tone} title={s.title} sub={s.sub} size={14} />
            {i < all.length - 1 && (
              <Arrow x1={bx + s.w + 3} y1={58} x2={bx + s.w + gap - 3} y2={58} />
            )}
          </React.Fragment>
        );
      })}
      <Txt x={20} y={122} anchor="start" bold>
        ② 验签：任何人拿公钥都能做
      </Txt>
      <Box x={20} y={134} w={170} h={48} tone="data" title="消息 M + 签名 S" size={14} />
      <Arrow x1={193} y1={158} x2={227} y2={158} />
      <Box
        x={230}
        y={134}
        w={170}
        h={48}
        tone="public"
        title={verifyTitle}
        sub={verifySub}
        size={14}
      />
      <Arrow x1={403} y1={158} x2={437} y2={158} />
      <Box
        x={440}
        y={134}
        w={180}
        h={48}
        title="✅ 通过 / ❌ 失败"
        sub="消息改一位就失败"
        size={14}
      />
    </Figure>
  );
};

// ───────────── 工具：通用"生成密钥 → 签名 → 验签"面板 ─────────────
export type SignAdapter<K> = {
  title: string;
  desc: string;
  gen: () => Promise<K>;
  /** 公钥的展示（已截断的字符串） */
  pub: (k: K) => Promise<string> | string;
  pubLabel: string;
  sign: (k: K, msg: Uint8Array) => Promise<Uint8Array>;
  verify: (k: K, sig: Uint8Array, msg: Uint8Array) => Promise<boolean>;
  /** 把签名拆成若干行展示 */
  show: (sig: Uint8Array) => [React.ReactNode, React.ReactNode][];
  note: React.ReactNode;
};

export function SignTool<K>({ a }: { a: SignAdapter<K> }) {
  const [key, setKey] = useState<K | null>(null);
  const [pub, setPub] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('转账 100 元给 Bob');
  const [got, setGot] = useState('转账 100 元给 Bob');
  const [round, setRound] = useState(0);

  const regen = useCallback(() => {
    setErr('');
    a.gen()
      .then(async (k) => {
        setPub(await a.pub(k));
        setKey(k);
      })
      .catch((e) => setErr(String((e && e.message) || e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(regen, [regen]);

  const sig = useAsync(() => (key ? a.sign(key, utf8(msg)) : undefined), [key, msg, round]);
  const ok = useAsync(
    () => (key && sig.value ? a.verify(key, sig.value, utf8(got)) : undefined),
    [key, sig.value, got],
  );

  return (
    <Panel title={a.title} desc={a.desc}>
      <Row align="center">
        <Btn onClick={regen}>🎲 重新生成密钥对</Btn>
        <Btn ghost onClick={() => setRound((n) => n + 1)} disabled={!key}>
          ✍️ 再签一次
        </Btn>
      </Row>
      <Field label={a.pubLabel}>
        <Out value={pub} placeholder="正在生成密钥…" tone="public" copy={false} />
      </Field>
      <Field label="① 要签名的消息">
        <TextIn
          value={msg}
          onChange={(v) => {
            setMsg(v);
            setGot(v);
          }}
        />
      </Field>
      <Field label="签名（私钥算出）">
        {sig.value ? <KV items={a.show(sig.value)} /> : <Out value="" placeholder="…" />}
      </Field>
      <Field label="② 对方收到的消息" hint="改掉一个字，看验签结果">
        <TextIn value={got} onChange={setGot} />
      </Field>
      <Row align="center">
        <span>验签结果：</span>
        {ok.value === undefined ? (
          <Tag>…</Tag>
        ) : ok.value ? (
          <Tag tone="public">✅ 签名有效：消息完整，且确实来自私钥持有者</Tag>
        ) : (
          <Tag tone="secret">❌ 签名无效：消息被改过，或不是这把私钥签的</Tag>
        )}
      </Row>
      <Err>{err || sig.error || ok.error}</Err>
      <Note>{a.note}</Note>
    </Panel>
  );
}
