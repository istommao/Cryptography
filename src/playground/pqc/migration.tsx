import React, { useMemo, useState } from 'react';
import * as ed from '@noble/ed25519';
import { ml_kem768 } from '@noble/post-quantum/ml-kem';
import { hkdf } from '@noble/hashes/hkdf';
import { sha256 } from '@noble/hashes/sha256';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Dot,
  Panel,
  Row,
  Btn,
  Out,
  Cols,
  Col,
  KV,
  Note,
  Err,
  Tag,
  toHex,
  short,
  concatBytes,
} from '../../kit';

/** 图解：混合密钥交换 */
export const HybridFigure = () => (
  <Figure h={262} caption="混合模式：两种算法的共享密钥拼在一起再派生，攻击者必须同时攻破两者">
    <Box x={20} y={20} w={200} h={56} tone="data" title="X25519" sub="经典 ECDH → 32 字节" />
    <Box
      x={20}
      y={104}
      w={200}
      h={56}
      tone="cipher"
      title="ML-KEM-768"
      sub="后量子 KEM → 32 字节"
    />
    <Arrow x1={224} y1={48} x2={276} y2={76} />
    <Arrow x1={224} y1={132} x2={276} y2={104} />
    <Box x={280} y={58} w={150} h={64} tone="plain" title="拼接成 64 字节" sub="ML-KEM ‖ X25519" />
    <Arrow x1={434} y1={90} x2={466} y2={90} />
    <Box x={470} y={58} w={150} h={64} tone="hash" title="密钥派生" sub="TLS 1.3 · HKDF" />
    <Arrow x1={545} y1={122} x2={545} y2={157} />
    <Box x={470} y={160} w={150} h={46} tone="key" title="🔑 会话密钥" />

    <Txt x={20} y={204} anchor="start">
      ⚛️ 量子计算机破解了 X25519 → 还有 ML-KEM 兜底
    </Txt>
    <Txt x={20} y={236} anchor="start">
      🐛 ML-KEM 日后被发现漏洞 → 还有 X25519 兜底
    </Txt>
  </Figure>
);

/** 图解：迁移时间线 */
export const PqTimelineFigure = () => {
  const ev: [number, string, string, string, any, number, number][] = [
    // 轴上 x, 年份, 标题, 副标题, tone, 方框 x, 方框宽
    [85, '2024', '标准落地', 'FIPS 203 / 204 / 205', 'public', 15, 140],
    [240, '2026', '协议跟进', 'RFC 10024 · IR 8547', 'data', 165, 150],
    [420, '2030', '弃用 Deprecated', 'RSA / ECC 不再推荐', 'key', 348, 144],
    [562, '2035', '禁用 Disallowed', 'RSA / ECC 退场', 'secret', 496, 132],
  ];
  return (
    <Figure
      h={196}
      caption="NIST 的节奏：2030 年后弃用、2035 年后禁用 RSA / ECDSA / EdDSA / DH / ECDH"
    >
      <Arrow x1={20} y1={118} x2={622} y2={118} />
      {ev.map(([x, year, title, sub, tone, bx, bw]) => (
        <React.Fragment key={year}>
          <Box x={bx} y={22} w={bw} h={54} tone={tone} title={title} sub={sub} size={14} />
          <Arrow x1={x} y1={76} x2={x} y2={110} head={false} dashed />
          <Dot x={x} y={118} r={7} tone={tone} />
          <Txt x={x} y={146} bold size={15}>
            {year}
          </Txt>
        </React.Fragment>
      ))}
      <Txt x={326} y={178} tone="data">
        📍 现在（2026 年底）：混合密钥交换已是主流浏览器的默认选项
      </Txt>
    </Figure>
  );
};

const info = (b: Uint8Array) => (
  <>
    {b.length} 字节
    <br />
    <span style={{ color: 'var(--ck-muted)' }}>{short(toHex(b), 10, 6)}</span>
  </>
);

/** 工具：现场跑一次 X25519 + ML-KEM-768 混合握手 */
export const HybridTool = () => {
  const [n, setN] = useState(0);
  const r = useMemo(() => {
    try {
      const t0 = performance.now();
      // 客户端：两把临时密钥
      const cx = ed.utils.randomPrivateKey();
      const cxPub = ed.curve25519.scalarMultBase(cx);
      const ck = ml_kem768.keygen();
      const clientShare = concatBytes(ck.publicKey, cxPub);
      // 服务器：封装 + 自己的 X25519 临时密钥
      const sx = ed.utils.randomPrivateKey();
      const sxPub = ed.curve25519.scalarMultBase(sx);
      const enc = ml_kem768.encapsulate(ck.publicKey);
      const serverShare = concatBytes(enc.cipherText, sxPub);
      const sSecret = concatBytes(enc.sharedSecret, ed.curve25519.scalarMult(sx, cxPub));
      // 客户端：解封装 + X25519
      const cSecret = concatBytes(
        ml_kem768.decapsulate(enc.cipherText, ck.secretKey),
        ed.curve25519.scalarMult(cx, sxPub),
      );
      const derive = (s: Uint8Array) => hkdf(sha256, s, undefined, 'hybrid demo', 32);
      return {
        clientShare,
        serverShare,
        cSecret,
        sSecret,
        cKey: derive(cSecret),
        sKey: derive(sSecret),
        ms: performance.now() - t0,
      };
    } catch (e: any) {
      return { error: String((e && e.message) || e) };
    }
  }, [n]);

  if ('error' in r) {
    return (
      <Panel title="混合握手">
        <Err>{r.error}</Err>
      </Panel>
    );
  }
  const same = toHex(r.cKey) === toHex(r.sKey);
  const split = (s: Uint8Array) => (
    <>
      <div style={{ whiteSpace: 'nowrap' }}>
        <Tag tone="cipher">ML-KEM</Tag> {short(toHex(s.slice(0, 32)), 6, 4)}
      </div>
      <div style={{ whiteSpace: 'nowrap', marginTop: 4 }}>
        <Tag tone="data">X25519</Tag> {short(toHex(s.slice(32)), 6, 4)}
      </div>
    </>
  );
  return (
    <Panel title="X25519 + ML-KEM-768 混合握手" desc="即 TLS 1.3 的 X25519MLKEM768 所做的事">
      <Row align="center">
        <Btn onClick={() => setN(n + 1)}>再握手一次</Btn>
        <Note>本次用时 {r.ms.toFixed(0)} ms（含双方全部运算）</Note>
      </Row>
      <Cols min={250}>
        <Col title="💻 客户端" tone="data">
          <KV
            items={[
              ['发出', info(r.clientShare)],
              ['组成', 'ML-KEM 公钥 1184 + X25519 公钥 32'],
              ['共享密钥', split(r.cSecret)],
            ]}
          />
        </Col>
        <Col title="🖥️ 服务器" tone="public">
          <KV
            items={[
              ['回复', info(r.serverShare)],
              ['组成', 'ML-KEM 密文 1088 + X25519 公钥 32'],
              ['共享密钥', split(r.sSecret)],
            ]}
          />
        </Col>
      </Cols>
      <Out
        copy={false}
        tone={same ? 'key' : 'secret'}
        value={`${same ? '🔑 双方派生出相同的会话密钥' : '❌ 密钥不一致'}\n${toHex(r.cKey)}`}
      />
      <Note>
        演示里用 HKDF-SHA256 直接派生；真实的 TLS 1.3 会把这 64 字节送入自己的密钥调度（key
        schedule）。
      </Note>
    </Panel>
  );
};
