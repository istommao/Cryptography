import React, { useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Panel,
  Row,
  Btn,
  Tag,
  KV,
  Note,
  Tone,
  toHex,
  short,
  randomBytes,
} from '../../kit';
import { ratchetStep, dhRatchet } from './lib';

/** 图解：握手 → 根密钥（DH 棘轮）→ 链密钥（对称棘轮）→ 消息密钥 */
export const RatchetFigure = () => (
  <Figure
    h={300}
    caption="两个棘轮叠在一起：横向的 DH 棘轮负责「自愈」，纵向的对称棘轮负责「一条消息一把密钥」"
  >
    <Txt x={410} y={20} muted size={12.5}>
      DH 棘轮：每收到对方的新公钥就做一次 DH，根密钥前进一格
    </Txt>
    <Box x={16} y={34} w={136} h={48} tone="public" title="X3DH / PQXDH" sub="首次握手" size={14} />
    <Arrow x1={152} y1={58} x2={200} y2={58} />
    <Box x={200} y={34} w={110} h={48} tone="secret" title="根密钥 ①" />
    <Arrow x1={310} y1={58} x2={358} y2={58} label="DH" />
    <Box x={358} y={34} w={110} h={48} tone="secret" title="根密钥 ②" />
    <Arrow x1={468} y1={58} x2={516} y2={58} label="DH" />
    <Box x={516} y={34} w={108} h={48} tone="secret" title="根密钥 ③" />

    <Arrow x1={413} y1={82} x2={413} y2={114} />
    {[0, 1, 2].map((i) => (
      <React.Fragment key={i}>
        <Box
          x={358}
          y={114 + i * 62}
          w={110}
          h={40}
          tone="hash"
          title={`链密钥 ${i + 1}`}
          size={14}
        />
        <Arrow x1={468} y1={134 + i * 62} x2={516} y2={134 + i * 62} />
        <Box
          x={516}
          y={114 + i * 62}
          w={108}
          h={40}
          tone="key"
          title={`🔑 消息 ${i + 1}`}
          size={14}
        />
        {i < 2 && <Arrow x1={413} y1={154 + i * 62} x2={413} y2={176 + i * 62} />}
      </React.Fragment>
    ))}

    <Box
      x={16}
      y={118}
      w={300}
      h={58}
      tone="public"
      title="前向保密 Forward Secrecy"
      sub="旧密钥用完即删，链只能往前走"
    />
    <Box
      x={16}
      y={196}
      w={300}
      h={58}
      tone="data"
      title="泄露后安全 Post-Compromise"
      sub="下一次 DH 棘轮换新链，攻击者出局"
    />
    <Txt x={166} y={282} muted size={12.5}>
      对称棘轮（右侧竖排）：每发一条消息前进一格
    </Txt>
  </Figure>
);

// ───────────────────────── 工具：对称棘轮 + 泄露演示 ─────────────────────────

type Msg = { n: number; epoch: number; idx: number; mk: string };
type State = {
  ck: Uint8Array;
  epoch: number;
  idx: number;
  msgs: Msg[];
  leak: { epoch: number; idx: number } | null;
};

const send = (s: State): State => {
  const { messageKey, nextChainKey } = ratchetStep(s.ck);
  return {
    ...s,
    ck: nextChainKey,
    idx: s.idx + 1,
    msgs: [
      ...s.msgs,
      { n: s.msgs.length + 1, epoch: s.epoch, idx: s.idx + 1, mk: toHex(messageKey) },
    ],
  };
};

const fresh = (): State => {
  let s: State = { ck: randomBytes(32), epoch: 0, idx: 0, msgs: [], leak: null };
  for (let i = 0; i < 3; i++) s = send(s);
  return s;
};

const statusOf = (m: Msg, leak: State['leak']): [Tone, string] => {
  if (!leak) return ['plain', '🔒 安全'];
  if (m.epoch < leak.epoch || (m.epoch === leak.epoch && m.idx <= leak.idx))
    return ['public', '🔒 仍然安全 · 前向保密'];
  if (m.epoch === leak.epoch) return ['secret', '🔓 攻击者可解密'];
  return ['data', '🔒 重新安全 · 已自愈'];
};

export const RatchetTool = () => {
  const [s, setS] = useState<State>(fresh);
  const leakedNow = !!s.leak && s.leak.epoch === s.epoch;

  return (
    <Panel title="棘轮演示" desc="发几条消息，再「泄露」一次链密钥，看看哪些消息会受影响">
      <Row>
        <Btn onClick={() => setS(send)}>发送下一条</Btn>
        <Btn
          ghost
          disabled={!!s.leak}
          onClick={() => setS((x) => ({ ...x, leak: { epoch: x.epoch, idx: x.idx } }))}
        >
          😈 泄露当前链密钥
        </Btn>
        <Btn
          ghost
          onClick={() =>
            setS((x) => ({
              ...x,
              ck: dhRatchet(x.ck, randomBytes(32)),
              epoch: x.epoch + 1,
              idx: 0,
            }))
          }
        >
          🔄 DH 棘轮（换新链）
        </Btn>
        <Btn ghost onClick={() => setS(fresh())}>
          重置
        </Btn>
      </Row>

      <KV
        items={[
          [
            '当前链密钥',
            <>
              {short(toHex(s.ck), 20, 8)}{' '}
              {leakedNow ? (
                <Tag tone="secret">攻击者也有</Tag>
              ) : (
                <Tag tone="public">只有双方知道</Tag>
              )}
            </>,
          ],
        ]}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'max-content minmax(0, 1fr) max-content',
          gap: '6px 12px',
          alignItems: 'center',
          maxHeight: 280,
          overflow: 'auto',
          padding: '10px 12px',
          border: '1px solid var(--ck-border)',
          borderRadius: 8,
          background: 'var(--ck-panel)',
          fontSize: 13,
        }}
      >
        {s.msgs.map((m, i) => {
          const [tone, text] = statusOf(m, s.leak);
          const newChain = i > 0 && s.msgs[i - 1].epoch !== m.epoch;
          return (
            <React.Fragment key={m.n}>
              {newChain && (
                <div style={{ gridColumn: '1 / -1', color: 'var(--ck-muted)', fontSize: 12 }}>
                  ── 🔄 DH 棘轮：换了一条全新的链 ──
                </div>
              )}
              <b>消息 {m.n}</b>
              <span className="ck-mono" style={{ color: 'var(--ck-muted)' }}>
                🔑 {short(m.mk, 12, 6)}
              </span>
              <Tag tone={tone}>{text}</Tag>
            </React.Fragment>
          );
        })}
      </div>

      <Note>
        消息密钥 = HMAC(链密钥, 0x01)，下一把链密钥 = HMAC(链密钥, 0x02)，旧链密钥立刻删除。 HMAC
        不可逆，所以拿到现在的链密钥也推不出以前的消息密钥。
      </Note>
    </Panel>
  );
};
