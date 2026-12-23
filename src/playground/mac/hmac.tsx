import React, { useMemo, useState } from 'react';
import { hmac } from '@noble/hashes/hmac';
import { sha256 } from '@noble/hashes/sha256';
import { sha1 } from '@noble/hashes/sha1';
import { sha512 } from '@noble/hashes/sha512';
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
  Out,
  Btn,
  Note,
  Cols,
  Col,
  utf8,
  toHex,
} from '../../kit';

/** 图解：HMAC 的两层结构 */
export const HmacFigure = () => (
  <Figure
    h={196}
    caption="HMAC(K, m) = H( (K ⊕ opad) ‖ H( (K ⊕ ipad) ‖ m ) ) —— 密钥在里外各包一层"
  >
    <Txt x={14} y={45} anchor="start" muted size={12.5}>
      内层
    </Txt>
    <Box x={52} y={22} w={116} h={40} tone="key" title="K ⊕ ipad" mono size={14} />
    <Box x={172} y={22} w={196} h={40} tone="data" title="消息 m" />
    <Arrow x1={372} y1={42} x2={420} y2={42} />
    <Box x={424} y={22} w={92} h={40} tone="primary" title="哈希 H" />

    <Arrow x1={470} y1={64} x2={470} y2={98} head={false} />
    <Arrow x1={470} y1={98} x2={270} y2={98} head={false} />
    <Arrow x1={270} y1={98} x2={270} y2={128} />

    <Txt x={14} y={155} anchor="start" muted size={12.5}>
      外层
    </Txt>
    <Box x={52} y={132} w={116} h={40} tone="key" title="K ⊕ opad" mono size={14} />
    <Box x={172} y={132} w={196} h={40} tone="hash" title="内层摘要" />
    <Arrow x1={372} y1={152} x2={420} y2={152} />
    <Box x={424} y={132} w={92} h={40} tone="primary" title="哈希 H" />
    <Arrow x1={520} y1={152} x2={548} y2={152} />
    <Box x={552} y={132} w={74} h={40} tone="hash" title="标签" />
  </Figure>
);

/** 图解：长度扩展攻击 */
export const LengthExtFigure = () => (
  <Figure
    h={118}
    caption="长度扩展攻击：SHA-256 这类哈希的摘要就是内部状态，攻击者可以“接着往下算”"
  >
    <Box x={14} y={22} w={52} h={44} tone="secret" title="key" mono size={14} />
    <Box x={66} y={22} w={76} h={44} tone="data" title="msg" mono size={14} />
    <Arrow x1={146} y1={44} x2={170} y2={44} />
    <Box x={174} y={22} w={136} h={44} tone="hash" title="摘要 = 内部状态" size={14} />
    <Arrow x1={314} y1={44} x2={338} y2={44} />
    <Box x={342} y={22} w={132} h={44} tone="secret" title="+ 填充 + 追加" size={14} />
    <Arrow x1={478} y1={44} x2={502} y2={44} />
    <Box x={506} y={22} w={120} h={44} tone="hash" title="新摘要 ✔" size={14} />
    <Txt x={14} y={92} anchor="start" muted size={12.5}>
      服务器：H(key ‖ msg)
    </Txt>
    <Txt x={626} y={92} anchor="end" muted size={12.5}>
      攻击者不知道 key，照样算出 H(key ‖ msg ‖ 填充 ‖ 追加)
    </Txt>
  </Figure>
);

const HASHES: Record<string, any> = { 'SHA-256': sha256, 'SHA-1': sha1, 'SHA-512': sha512 };

/** 常数时间比较（演示用） */
const safeEqual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};

/** 工具：HMAC 计算 + 篡改校验 */
export const HmacTool = () => {
  const [key, setKey] = useState('my-secret-key');
  const [msg, setMsg] = useState('转账 100 元给 Alice');
  const [alg, setAlg] = useState('SHA-256');
  const [recv, setRecv] = useState('转账 100 元给 Alice');

  const tag = useMemo(() => toHex(hmac(HASHES[alg], utf8(key), utf8(msg))), [key, msg, alg]);
  const recvTag = useMemo(() => toHex(hmac(HASHES[alg], utf8(key), utf8(recv))), [key, recv, alg]);
  const ok = safeEqual(tag, recvTag);

  return (
    <Panel title="HMAC" desc="发送方算标签，接收方用同一把密钥重算并比对">
      <Row>
        <Field label="哈希算法" inline>
          <Seg value={alg} onChange={setAlg} options={['SHA-256', 'SHA-512', 'SHA-1']} />
        </Field>
        <Field label="共享密钥 K">
          <TextIn value={key} onChange={setKey} mono />
        </Field>
      </Row>
      <Cols>
        <Col title="📤 发送方" tone="data">
          <Field label="消息 m">
            <TextIn value={msg} onChange={setMsg} rows={2} />
          </Field>
          <Field label={`标签 = HMAC-${alg}(K, m)`}>
            <Out value={tag} tone="hash" />
          </Field>
        </Col>
        <Col title="📥 接收方" tone="public">
          <Field label="收到的消息" hint="改一个字试试">
            <TextIn value={recv} onChange={setRecv} rows={2} />
          </Field>
          <Field label="用 K 重算的标签">
            <Out value={recvTag} tone={ok ? 'public' : 'secret'} copy={false} />
          </Field>
          <Out
            mono={false}
            copy={false}
            tone={ok ? 'public' : 'secret'}
            value={
              ok
                ? '✅ 标签一致：消息完整，且确实来自持有密钥的人'
                : '❌ 标签不一致：消息被篡改，拒收'
            }
          />
        </Col>
      </Cols>
      <Row align="center">
        <Btn ghost onClick={() => setRecv(msg)}>
          重置为原消息
        </Btn>
        <Btn ghost onClick={() => setRecv(msg.replace(/\d+/, (n) => n + '00'))}>
          模拟中间人把金额改大
        </Btn>
      </Row>
      <Note>没有密钥的攻击者改了消息，却算不出与之匹配的新标签。</Note>
    </Panel>
  );
};
