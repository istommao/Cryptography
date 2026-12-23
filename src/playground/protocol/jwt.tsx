import React, { useMemo, useState } from 'react';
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
  Cols,
  Note,
  Err,
  Tone,
  utf8,
  toB64Url,
} from '../../kit';
import { jwtDecode, jwtSignHS256, jwtVerifyHS256 } from './lib';

/** 图解：三段式结构 */
export const JwtFigure = () => (
  <Figure h={214} caption="JWT = 头部 . 载荷 . 签名 —— 前两段只是编码，第三段才是防伪的关键">
    <Box x={24} y={18} w={180} h={40} tone="plain" title="eyJhbGciOiJIUzI1…" mono size={13} />
    <Txt x={214} y={50} bold size={22}>
      .
    </Txt>
    <Box x={224} y={18} w={180} h={40} tone="data" title="eyJzdWIiOiJhbGlj…" mono size={13} />
    <Txt x={414} y={50} bold size={22}>
      .
    </Txt>
    <Box x={424} y={18} w={192} h={40} tone="hash" title="SflKxwRJSMeKKF2Q…" mono size={13} />

    <Arrow x1={114} y1={60} x2={114} y2={94} label="Base64URL 解码" dx={54} dy={4} />
    <Arrow x1={314} y1={60} x2={314} y2={94} label="Base64URL 解码" dx={54} dy={4} />
    <Arrow x1={520} y1={94} x2={520} y2={60} tone="hash" label="计算" dx={22} dy={4} />

    <Box x={24} y={96} w={180} h={76} tone="plain" />
    <Txt x={114} y={118} bold>
      Header 头部
    </Txt>
    <Txt x={114} y={139} mono size={12.5}>
      "alg": "HS256"
    </Txt>
    <Txt x={114} y={158} mono size={12.5}>
      "typ": "JWT"
    </Txt>

    <Box x={224} y={96} w={180} h={76} tone="data" />
    <Txt x={314} y={118} bold tone="data">
      Payload 载荷
    </Txt>
    <Txt x={314} y={139} mono size={12.5} tone="data">
      "sub": "alice"
    </Txt>
    <Txt x={314} y={158} mono size={12.5} tone="data">
      "exp": 1798070400
    </Txt>

    <Box x={424} y={96} w={192} h={76} tone="hash" />
    <Txt x={520} y={118} bold tone="hash">
      Signature 签名
    </Txt>
    <Txt x={520} y={139} mono size={12.5} tone="hash">
      HMAC-SHA256(密钥,
    </Txt>
    <Txt x={520} y={158} mono size={12.5} tone="hash">
      头部 + "." + 载荷)
    </Txt>

    <Txt x={214} y={198} muted size={12.5}>
      ⚠️ 只是编码，没有加密 —— 谁都能读
    </Txt>
    <Txt x={520} y={198} muted size={12.5}>
      🔑 没有密钥就伪造不了
    </Txt>
  </Figure>
);

// ───────────────────────── 工具 ─────────────────────────

const SECRET = 'demo-secret-change-me';

const initialPayload = () => {
  const now = Math.floor(Date.now() / 1000);
  return { sub: 'alice', name: 'Alice', admin: false, iat: now, exp: now + 3600 };
};

const fmtTime = (sec: number) => new Date(sec * 1000).toLocaleString();

export const JwtTool = () => {
  const [secret, setSecret] = useState(SECRET);
  const [init] = useState(initialPayload);
  const [payloadText, setPayloadText] = useState(() => JSON.stringify(init, null, 2));
  const [token, setToken] = useState(() => jwtSignHS256(init, SECRET));
  const [signErr, setSignErr] = useState('');

  const sign = () => {
    try {
      setToken(jwtSignHS256(JSON.parse(payloadText), secret));
      setSignErr('');
    } catch (e) {
      setSignErr('载荷不是合法的 JSON');
    }
  };

  // 改载荷、不重签：模拟攻击者把自己改成管理员
  const forge = () => {
    try {
      const d = jwtDecode(token);
      const evil = toB64Url(utf8(JSON.stringify({ ...d.payload, admin: true })));
      setToken(`${d.headerRaw}.${evil}.${d.signature}`);
    } catch (e) {
      // 令牌本身不合法时不处理
    }
  };

  const view = useMemo(() => {
    try {
      const d = jwtDecode(token);
      const alg = String(d.header.alg);
      let tone: Tone = 'plain';
      let verdict: string;
      if (alg.toLowerCase() === 'none') {
        tone = 'secret';
        verdict = '⛔ alg = none：这个令牌根本没有签名，必须拒绝';
      } else if (alg !== 'HS256') {
        verdict = `ℹ️ 算法是 ${alg}：需要对应的公钥才能验证，本工具只演示 HS256`;
      } else if (!jwtVerifyHS256(token, secret)) {
        tone = 'secret';
        verdict = '❌ 签名无效：内容被改过，或者密钥不对';
      } else if (typeof d.payload.exp === 'number' && d.payload.exp * 1000 < Date.now()) {
        tone = 'key';
        verdict = `⚠️ 签名有效，但已于 ${fmtTime(d.payload.exp)} 过期`;
      } else {
        tone = 'public';
        verdict =
          '✅ 签名有效' +
          (typeof d.payload.exp === 'number'
            ? `，${fmtTime(d.payload.exp)} 前可用`
            : '（没有 exp，永不过期 ⚠️）');
      }
      return { d, tone, verdict, error: '' };
    } catch (e: any) {
      return { d: null, tone: 'plain' as Tone, verdict: '', error: String((e && e.message) || e) };
    }
  }, [token, secret]);

  return (
    <Panel title="JWT 签发 · 解码 · 验证" desc="HS256，全部在浏览器本地计算">
      <Field label="密钥（只有服务器知道）">
        <TextIn value={secret} onChange={setSecret} mono />
      </Field>
      <Field label="① 载荷 Payload" hint="随便改，然后重新签发">
        <TextIn value={payloadText} onChange={setPayloadText} rows={7} mono />
      </Field>
      <Row>
        <Btn onClick={sign}>用密钥签发</Btn>
        <Btn ghost onClick={forge}>
          冒充攻击者：改成 admin，但不重签
        </Btn>
      </Row>
      <Err>{signErr}</Err>
      <Field label="② 令牌 JWT" hint="也可以粘贴你自己的">
        <TextIn value={token} onChange={setToken} rows={4} mono />
      </Field>
      <Err>{view.error}</Err>
      {view.d && (
        <>
          <Cols min={200}>
            <Field label="解码：Header">
              <Out copy={false} value={JSON.stringify(view.d.header, null, 2)} />
            </Field>
            <Field label="解码：Payload">
              <Out copy={false} tone="data" value={JSON.stringify(view.d.payload, null, 2)} />
            </Field>
          </Cols>
          <Field label="③ 验证结果">
            <Out copy={false} mono={false} tone={view.tone} value={view.verdict} />
          </Field>
        </>
      )}
      <Note>解码不需要密钥 —— 所以别往 JWT 里放密码、手机号这类敏感信息。</Note>
    </Panel>
  );
};
