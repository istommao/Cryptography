import React, { useState } from 'react';
import {
  Figure,
  Box,
  Txt,
  Actor,
  G,
  Panel,
  Row,
  Field,
  NumIn,
  Seg,
  Btn,
  KV,
  Note,
  Tag,
} from '../../kit';

// ───────────── 图解：阿里巴巴洞穴 ─────────────

export const ZkpCaveFigure = () => (
  <Figure
    h={272}
    caption="阿里巴巴洞穴：Peggy 每次都能从指定通道出来 → 她知道口令；而 Victor 始终没听到口令"
  >
    {/* 洞穴：环形通道 + 入口走廊（先描边再填充，接缝自然融合） */}
    <G>
      <ellipse
        className="ck-stroke"
        cx={200}
        cy={136}
        rx={110}
        ry={68}
        style={{ strokeWidth: 38 }}
      />
      <line className="ck-stroke" x1={30} y1={136} x2={96} y2={136} style={{ strokeWidth: 38 }} />
      <ellipse
        cx={200}
        cy={136}
        rx={110}
        ry={68}
        fill="none"
        style={{ stroke: 'var(--f)', strokeWidth: 35 }}
      />
      <line x1={28} y1={136} x2={98} y2={136} style={{ stroke: 'var(--f)', strokeWidth: 35 }} />
    </G>
    <G tone="secret">
      <rect className="ck-shape" x={303} y={116} width={14} height={40} rx={3} />
    </G>
    <Txt x={200} y={73} bold>
      通道 A
    </Txt>
    <Txt x={200} y={209} bold>
      通道 B
    </Txt>
    <Txt x={252} y={132} tone="secret" bold size={13}>
      🚪 魔法门
    </Txt>
    <Txt x={252} y={150} tone="secret" size={12}>
      需要口令
    </Txt>
    <Actor x={122} y={88} r={15} emoji="👩" tone="data" />
    <Txt x={160} y={124} size={12.5} tone="data">
      Peggy 证明者
    </Txt>
    <Actor x={56} y={206} r={18} emoji="👨" name="Victor 验证者" tone="public" />

    <Box
      x={372}
      y={22}
      w={252}
      h={50}
      tone="data"
      title="① Peggy 随机走进 A 或 B"
      sub="Victor 在洞外，看不到"
      size={13.5}
    />
    <Box
      x={372}
      y={84}
      w={252}
      h={50}
      tone="public"
      title="② Victor 喊：“从 A 出来！”"
      sub="随机挑战，事先猜不到"
      size={13.5}
    />
    <Box
      x={372}
      y={146}
      w={252}
      h={50}
      tone="data"
      title="③ Peggy 从 A 走出"
      sub="知道口令 → 每次都能做到"
      size={13.5}
    />
    <Txt x={498} y={222} muted size={12.5}>
      不知道口令？每轮只有 1/2 概率蒙对
    </Txt>
    <Txt x={498} y={242} muted size={12.5}>
      20 轮全中 ≈ 百万分之一
    </Txt>
  </Figure>
);

// ───────────── 工具：Schnorr 身份识别协议（玩具参数）─────────────

const P = 2039; // 安全素数 p = 2q + 1
const Q = 1019;
const GEN = 4; // 阶为 q 的生成元

export const powmod = (b: number, e: number, m: number) => {
  let r = 1;
  b %= m;
  while (e > 0) {
    if (e & 1) r = (r * b) % m;
    b = (b * b) % m;
    e = Math.floor(e / 2);
  }
  return r;
};

const rand = (n: number) => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % n;
};

type Round = {
  cheat: boolean;
  r?: number;
  guess?: number;
  t: number;
  c: number;
  s: number;
  lhs: number;
  rhs: number;
  ok: boolean;
};

/** 跑一轮。挑战 c 只取 0/1（和洞穴一样二选一） */
export function runRound(x: number, cheat: boolean): Round {
  const y = powmod(GEN, x, P);
  const c = rand(2);
  if (!cheat) {
    const r = 1 + rand(Q - 1);
    const t = powmod(GEN, r, P);
    const s = (r + c * x) % Q;
    const lhs = powmod(GEN, s, P);
    const rhs = (t * powmod(y, c, P)) % P;
    return { cheat, r, t, c, s, lhs, rhs, ok: lhs === rhs };
  }
  // 作弊者不知道 x：先赌一个挑战 guess，随机选 s，倒推 t = g^s · y^(−guess)
  const guess = rand(2);
  const s = rand(Q);
  const yInv = powmod(y, P - 2, P);
  const t = (powmod(GEN, s, P) * powmod(yInv, guess, P)) % P;
  const lhs = powmod(GEN, s, P);
  const rhs = (t * powmod(y, c, P)) % P;
  return { cheat, guess, t, c, s, lhs, rhs, ok: lhs === rhs };
}

export const SchnorrTool = () => {
  const [x, setX] = useState(357);
  const [cheat, setCheat] = useState(false);
  const [rounds, setRounds] = useState<Round[]>(() => [runRound(357, false)]);

  const reset = (nx: number, nc: boolean) => {
    setX(nx);
    setCheat(nc);
    setRounds([runRound(nx, nc)]);
  };
  const run = (k: number) =>
    setRounds((rs) => [...rs, ...Array.from({ length: k }, () => runRound(x, cheat))].slice(-200));

  const y = powmod(GEN, x, P);
  const last = rounds[rounds.length - 1];
  const total = rounds.length;
  const passed = rounds.filter((r) => r.ok).length;
  const firstFail = rounds.findIndex((r) => !r.ok);
  const odds =
    total <= 40 ? `1/2^${total} ≈ ${(100 / Math.pow(2, total)).toPrecision(2)}%` : `1/2^${total}`;

  return (
    <Panel title="Schnorr 身份识别" desc="证明“我知道 x”，但不说出 x（玩具参数，仅演示）">
      <Row>
        <Field label="证明者" inline>
          <Seg
            value={cheat ? 'cheat' : 'honest'}
            onChange={(v) => reset(x, v === 'cheat')}
            options={[
              { value: 'honest', label: '诚实（知道 x）' },
              { value: 'cheat', label: '作弊（不知道 x）' },
            ]}
          />
        </Field>
        <Field label="秘密 x（1 ~ 1018）" inline>
          <NumIn value={x} onChange={(v) => reset(Math.round(v), cheat)} min={1} max={Q - 1} />
        </Field>
      </Row>
      <KV
        items={[
          ['公开参数', `p = ${P}，q = ${Q}，g = ${GEN}`],
          ['公钥 y = g^x mod p', String(y)],
        ]}
      />
      <Row>
        <Btn onClick={() => run(1)}>再跑一轮</Btn>
        <Btn ghost onClick={() => run(20)}>
          连跑 20 轮
        </Btn>
        <Btn ghost onClick={() => reset(x, cheat)}>
          重来
        </Btn>
      </Row>

      <div className="ck-field">
        <span className="ck-field-label">
          <span>第 {total} 轮的过程</span>
        </span>
        <KV
          items={
            last.cheat
              ? [
                  [
                    '① 承诺 t',
                    `作弊者赌挑战是 ${last.guess}，随机选 s = ${last.s}，倒推 t = g^s · y^(−${last.guess}) = ${last.t}`,
                  ],
                  [
                    '② 挑战 c',
                    `Victor 随机出题：c = ${last.c}${
                      last.c === last.guess ? '（被赌中了）' : '（没赌中）'
                    }`,
                  ],
                  ['③ 响应 s', `只能交出事先准备的 s = ${last.s}`],
                  [
                    '④ 验证',
                    `g^s = ${last.lhs}，t · y^c = ${last.rhs} → ${
                      last.ok ? '相等 ✅' : '不相等 ❌'
                    }`,
                  ],
                ]
              : [
                  ['① 承诺 t', `选随机数 r = ${last.r}，发送 t = g^r mod p = ${last.t}`],
                  ['② 挑战 c', `Victor 随机出题：c = ${last.c}`],
                  ['③ 响应 s', `s = r + c·x mod q = ${last.s}`],
                  [
                    '④ 验证',
                    `g^s = ${last.lhs}，t · y^c = ${last.rhs} → ${
                      last.ok ? '相等 ✅' : '不相等 ❌'
                    }`,
                  ],
                ]
          }
          mono={false}
        />
      </div>

      <div className="ck-field">
        <span className="ck-field-label">
          <span>
            战绩：{total} 轮通过 {passed} 轮
          </span>
        </span>
        <div style={{ lineHeight: 1.8, wordBreak: 'break-all', letterSpacing: 1 }}>
          {rounds
            .slice(-60)
            .map((r) => (r.ok ? '✅' : '❌'))
            .join('')}
        </div>
      </div>
      <div>
        {firstFail >= 0 ? (
          <Tag tone="secret">❌ 第 {firstFail + 1} 轮露馅：Victor 确定对方不知道 x</Tag>
        ) : (
          <Tag tone="public">
            ✅ 连过 {total} 轮：不知道 x 的人能做到的概率只有 {odds}
          </Tag>
        )}
      </div>
      <Note>
        真实协议把挑战 c 取成 256 位的大数，一轮就把作弊概率压到 1/2^256；Victor 看到的 (t, c, s)
        自己也能凭空造出来，所以学不到 x。
      </Note>
    </Panel>
  );
};
