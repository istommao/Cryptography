import React, { useMemo, useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  G,
  Panel,
  Field,
  TextIn,
  Btn,
  KV,
  Tag,
  Note,
  Err,
  Tone,
} from '../../kit';
import { Asn1Node, parseDer, pemToDer, certSummary, SAMPLE_CERT } from './lib';

// ───────────────────────── 图 1：证书里有什么 ─────────────────────────

const CertRow: React.FC<{ y: number; tone: Tone; label: string; value: string }> = ({
  y,
  tone,
  label,
  value,
}) => (
  <>
    <Box x={44} y={y} w={300} h={28} r={6} tone={tone} />
    <Txt x={56} y={y + 19} anchor="start" tone={tone} bold size={13}>
      {label}
    </Txt>
    <Txt x={332} y={y + 19} anchor="end" tone={tone} mono size={12}>
      {value}
    </Txt>
  </>
);

export const CertFigure = () => (
  <Figure h={270} caption="证书 = 「这把公钥属于这个名字」的声明 + CA 的签名担保">
    <G>
      <rect className="ck-shape" x={30} y={12} width={328} height={250} rx={12} />
    </G>
    <Txt x={194} y={36} bold>
      📜 X.509 证书
    </Txt>
    <CertRow y={48} tone="data" label="主体 Subject" value="example.com" />
    <CertRow y={82} tone="public" label="公钥 Public Key" value="04 35 e4 c9 …" />
    <CertRow y={116} tone="plain" label="签发者 Issuer" value="Example CA" />
    <CertRow y={150} tone="plain" label="有效期 Validity" value="12-23 → 02-08" />
    <CertRow y={184} tone="plain" label="扩展 Extensions" value="域名 · 用途 …" />
    <CertRow y={224} tone="hash" label="签名 Signature" value="30 45 02 21 …" />

    {/* 花括号：前五行是被签名的内容 */}
    <G>
      <path
        className="ck-stroke"
        d="M366,50 q10,0 10,10 v60 q0,10 10,10 q-10,0 -10,10 v60 q0,10 -10,10"
      />
    </G>
    <Txt x={396} y={126} anchor="start" bold>
      待签名内容 TBS
    </Txt>
    <Txt x={396} y={145} anchor="start" muted size={12.5}>
      改动任何一个字节，签名就失效
    </Txt>
    <Arrow x1={525} y1={156} x2={525} y2={214} label="哈希" dx={20} dy={4} />
    <Box x={440} y={216} w={170} h={44} tone="secret" title="🔐 CA 私钥签名" />
    <Arrow x1={440} y1={238} x2={348} y2={238} />
  </Figure>
);

// ───────────────────────── 图 2：信任链 ─────────────────────────

export const ChainFigure = () => (
  <Figure h={190} caption="浏览器从站点证书一路往上验签，直到碰到信任库里预装的根证书">
    <Box x={20} y={26} w={172} h={60} tone="public" title="根 CA 证书" sub="自签名 · 离线保管" />
    <Arrow x1={192} y1={56} x2={234} y2={56} label="签发" />
    <Box x={234} y={26} w={172} h={60} title="中间 CA 证书" sub="日常负责签发" />
    <Arrow x1={406} y1={56} x2={448} y2={56} label="签发" />
    <Box x={448} y={26} w={172} h={60} tone="data" title="站点证书" sub="example.com" />

    <Arrow
      x1={534}
      y1={90}
      x2={330}
      y2={90}
      bend={-14}
      dy={20}
      tone="hash"
      label="用中间 CA 的公钥验签"
    />
    <Arrow
      x1={310}
      y1={90}
      x2={126}
      y2={90}
      bend={-14}
      dy={20}
      tone="hash"
      label="用根 CA 的公钥验签"
    />

    <Box x={20} y={146} w={172} h={34} tone="muted" title="🖥️ 系统 / 浏览器信任库" size={12.5} />
    <Arrow x1={60} y1={146} x2={60} y2={90} dashed />
    <Txt x={70} y={136} anchor="start" muted size={12}>
      信任的起点
    </Txt>
  </Figure>
);

// ───────────────────────── 工具：ASN.1 结构查看器 ─────────────────────────

const toneOf = (n: Asn1Node): Tone => {
  if (n.cls !== 0) return 'primary';
  if (n.constructed) return 'muted';
  switch (n.tagNum) {
    case 6:
      return 'cipher';
    case 23:
    case 24:
      return 'public';
    case 12:
    case 19:
    case 22:
      return 'data';
    case 3:
    case 4:
      return 'hash';
    default:
      return 'key';
  }
};

const NodeView: React.FC<{ n: Asn1Node; depth: number }> = ({ n, depth }) => (
  <div
    style={
      depth
        ? { marginLeft: 9, paddingLeft: 12, borderLeft: '1px solid var(--ck-border)' }
        : undefined
    }
  >
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'baseline',
        gap: '2px 8px',
        padding: '2px 0',
      }}
    >
      <Tag tone={toneOf(n)}>{n.name}</Tag>
      {n.tagNum === 6 && n.cls === 0 && n.note ? (
        <>
          <b>{n.note}</b>
          <span className="ck-mono" style={{ color: 'var(--ck-muted)' }}>
            {n.value}
          </span>
        </>
      ) : (
        <>
          {n.value && (
            <span className="ck-mono" style={{ wordBreak: 'break-all' }}>
              {n.value}
            </span>
          )}
          {n.note && <span style={{ color: 'var(--ck-muted)' }}>{n.note}</span>}
        </>
      )}
      <span style={{ color: 'var(--ck-muted)', fontSize: 12 }}>
        {n.children && !n.encapsulated ? `${n.children.length} 项 · ` : ''}
        {n.len} 字节{n.encapsulated ? ' · 内含 ↓' : ''}
      </span>
    </div>
    {n.children && n.children.map((c, i) => <NodeView key={i} n={c} depth={depth + 1} />)}
  </div>
);

const daysBetween = (a: string, b: string) => {
  const p = (s: string) => Date.parse(s.replace(' UTC', 'Z').replace(' ', 'T'));
  const d = (p(b) - p(a)) / 86400000;
  return Number.isFinite(d) ? Math.round(d) : null;
};

export const Asn1Tool = () => {
  const [pem, setPem] = useState(SAMPLE_CERT);

  const parsed = useMemo(() => {
    try {
      const { der, label } = pemToDer(pem);
      const root = parseDer(der);
      return { root, label, size: der.length, sum: certSummary(root), error: '' };
    } catch (e: any) {
      return { root: null, label: '', size: 0, sum: null, error: String((e && e.message) || e) };
    }
  }, [pem]);

  const s = parsed.sum;
  const days = s ? daysBetween(s.notBefore, s.notAfter) : null;

  return (
    <Panel title="证书 / ASN.1 结构查看器" desc="粘贴 PEM，看看证书里到底写了什么">
      <Field label="PEM（证书、公钥、CSR 都可以）" hint="解析在浏览器本地完成，不会上传">
        <TextIn value={pem} onChange={setPem} rows={6} mono style={{ fontSize: 12.5 }} />
      </Field>
      <div>
        <Btn ghost onClick={() => setPem(SAMPLE_CERT)}>
          载入示例证书
        </Btn>
      </div>
      <Err>{parsed.error}</Err>

      {s && (
        <Field label="证书摘要">
          <KV
            mono={false}
            items={[
              ['主体', s.subject],
              [
                '签发者',
                <>
                  {s.issuer} {s.selfSigned && <Tag tone="key">自签名</Tag>}{' '}
                  {s.isCA && <Tag tone="public">CA</Tag>}
                </>,
              ],
              [
                '有效期',
                <>
                  {s.notBefore.slice(0, 10)} → {s.notAfter.slice(0, 10)}
                  {days != null && (
                    <span style={{ color: 'var(--ck-muted)' }}> （共 {days} 天）</span>
                  )}
                </>,
              ],
              ['域名 SAN', s.san.length ? s.san.join('、') : '—'],
              ['公钥算法', s.keyAlg],
              ['签名算法', s.sigAlg],
            ]}
          />
        </Field>
      )}

      {parsed.root && (
        <Field
          label={`ASN.1 结构（${parsed.label} · ${parsed.size} 字节）`}
          hint="标签 · 值 · 长度，一层层嵌套"
        >
          <div
            style={{
              maxHeight: 380,
              overflow: 'auto',
              padding: '10px 12px',
              border: '1px solid var(--ck-border)',
              borderRadius: 8,
              background: 'var(--ck-panel)',
              fontSize: 13,
              lineHeight: 1.7,
            }}
          >
            <NodeView n={parsed.root} depth={0} />
          </div>
        </Field>
      )}
      <Note>示例是一张自签名的测试证书（CN=example.test）。别把真实私钥粘贴到任何网页里。</Note>
    </Panel>
  );
};
