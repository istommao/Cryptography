import React, { useMemo, useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  G,
  Actor,
  Panel,
  Field,
  TextIn,
  Out,
  Tag,
  Note,
  Err,
  Tone,
} from '../../kit';
import { parseSuite, Level } from './lib';

// ───────────────────────── 图 1：TLS 1.3 握手时序 ─────────────────────────

const L = 70; // 客户端生命线
const R = 570; // 服务器生命线

const Msg: React.FC<{
  y: number;
  dir: 'right' | 'left' | 'both';
  lines: string[];
  note: string;
  encrypted?: boolean;
}> = ({ y, dir, lines, note, encrypted }) => (
  <>
    {lines.map((t, i) => (
      <Txt
        key={i}
        x={320}
        y={y - 8 - (lines.length - 1 - i) * 16}
        mono
        bold
        size={12.5}
        tone={encrypted ? 'cipher' : undefined}
      >
        {t}
      </Txt>
    ))}
    <Arrow
      x1={dir === 'left' ? R - 4 : L + 4}
      y1={y}
      x2={dir === 'left' ? L + 4 : R - 4}
      y2={y}
      both={dir === 'both'}
      tone={encrypted ? 'cipher' : undefined}
    />
    <Txt x={320} y={y + 17} muted size={12.5}>
      {note}
    </Txt>
  </>
);

export const HandshakeFigure = () => (
  <Figure
    h={408}
    caption="TLS 1.3 握手：花括号 { } 里的消息已经加密；一个来回（1-RTT）之后就能发数据"
  >
    <Actor x={L} y={34} emoji="💻" name="客户端" tone="data" />
    <Actor x={R} y={34} emoji="🖥️" name="服务器" tone="public" />
    <G tone="muted" dashed>
      <line className="ck-stroke" x1={L} y1={84} x2={L} y2={400} />
      <line className="ck-stroke" x1={R} y1={84} x2={R} y2={400} />
    </G>

    <Msg
      y={112}
      dir="right"
      lines={['ClientHello + key_share']}
      note="我支持这些算法；这是我的临时公钥"
    />
    <Msg
      y={166}
      dir="left"
      lines={['ServerHello + key_share']}
      note="就用这一套；这是我的临时公钥"
    />

    <Box
      x={140}
      y={196}
      w={360}
      h={28}
      r={14}
      tone="key"
      title="🔑 双方算出同一把握手密钥，此后全程加密"
      size={12.5}
    />

    <Msg
      y={272}
      dir="left"
      encrypted
      lines={['{EncryptedExtensions, Certificate,', 'CertificateVerify, Finished}']}
      note="证书 + 用证书私钥对握手记录的签名 + 校验码"
    />
    <Msg y={326} dir="right" encrypted lines={['{Finished}']} note="握手记录对得上，确认完毕" />
    <Msg
      y={380}
      dir="both"
      encrypted
      lines={['[Application Data]']}
      note="HTTP 请求与响应（AEAD 加密）"
    />
  </Figure>
);

// ───────────────────────── 图 2：四类算法各司其职 ─────────────────────────

export const RolesFigure = () => {
  const items: { tone: Tone; title: string; sub: string; note: string }[] = [
    { tone: 'public', title: '① 密钥交换', sub: 'X25519MLKEM768', note: '协商出共享秘密' },
    { tone: 'secret', title: '② 身份认证', sub: '证书 + 数字签名', note: '证明"我是我"' },
    { tone: 'key', title: '③ 密钥派生', sub: 'HKDF', note: '秘密 → 各种密钥' },
    { tone: 'cipher', title: '④ 加密数据', sub: 'AES-GCM 等 AEAD', note: '保密 + 防篡改' },
  ];
  return (
    <Figure h={122} caption="一次 TLS 连接，把前面学过的四类算法全用上了">
      {items.map((it, i) => (
        <React.Fragment key={i}>
          <Box
            x={14 + i * 157}
            y={16}
            w={141}
            h={60}
            tone={it.tone}
            title={it.title}
            sub={it.sub}
          />
          <Txt x={84.5 + i * 157} y={100} muted size={12.5}>
            {it.note}
          </Txt>
          {i < 3 && <Arrow x1={156 + i * 157} y1={46} x2={170 + i * 157} y2={46} />}
        </React.Fragment>
      ))}
    </Figure>
  );
};

// ───────────────────────── 工具：密码套件名拆解器 ─────────────────────────

const PRESETS = [
  'TLS_AES_256_GCM_SHA384',
  'TLS_CHACHA20_POLY1305_SHA256',
  'ECDHE-RSA-AES128-GCM-SHA256',
  'TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA',
  'TLS_RSA_WITH_3DES_EDE_CBC_SHA',
];

const TONE: Record<Level, Tone> = { ok: 'public', warn: 'key', bad: 'secret', info: 'plain' };
const MARK: Record<Level, string> = { ok: '✅', warn: '⚠️', bad: '⛔', info: 'ℹ️' };

export const SuiteTool = () => {
  const [name, setName] = useState(PRESETS[0]);
  const res = useMemo(() => {
    try {
      return { info: parseSuite(name), error: '' };
    } catch (e: any) {
      return { info: null, error: String((e && e.message) || e) };
    }
  }, [name]);

  return (
    <Panel title="密码套件名拆解器" desc="点一个例子，或粘贴你服务器配置里的套件名">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            className="ck-mono"
            onClick={() => setName(p)}
            style={{
              cursor: 'pointer',
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: 12,
              lineHeight: 1.6,
              border: `1px solid ${p === name ? 'var(--ck-primary)' : 'var(--ck-border)'}`,
              background: p === name ? 'var(--ck-primary-soft)' : 'var(--ck-bg)',
              color: p === name ? 'var(--ck-primary)' : 'var(--ck-muted)',
            }}
          >
            {p}
          </button>
        ))}
      </div>
      <Field label="套件名" hint="IANA 写法（TLS_…）和 OpenSSL 写法（ECDHE-…）都认识">
        <TextIn value={name} onChange={setName} mono />
      </Field>
      <Err>{res.error}</Err>
      {res.info && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {res.info.parts.map((p, i) => (
              <div
                key={i}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1fr)',
                  gap: 4,
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--ck-border)',
                  background: 'var(--ck-panel)',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <Tag tone={TONE[p.level]}>
                    <span className="ck-mono">{p.text}</span>
                  </Tag>
                  <b>
                    {MARK[p.level]} {p.role}
                  </b>
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.6 }}>{p.desc}</div>
              </div>
            ))}
          </div>
          <Out copy={false} mono={false} tone={TONE[res.info.level]} value={res.info.verdict} />
        </>
      )}
      <Note>TLS 1.3 只保留了 5 个套件，全部是 AEAD；老版本里那些危险选项被直接删掉了。</Note>
    </Panel>
  );
};
