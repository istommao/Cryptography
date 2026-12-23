import React, { useMemo, useState } from 'react';
import { sha256 } from '@noble/hashes/sha256';
import {
  Figure,
  Box,
  Arrow,
  Actor,
  Panel,
  Row,
  Field,
  TextIn,
  Btn,
  Out,
  Cols,
  Col,
  Note,
  Tag,
  utf8,
  toHex,
  fromHex,
  randomBytes,
  concatBytes,
} from '../../kit';

/** 图解：先承诺、后揭示 */
export const CommitmentFigure = () => (
  <Figure h={284} caption="先交出“封好的信封”，之后再公开内容 —— 对方不能偷看，自己也不能反悔">
    <line
      x1={70}
      y1={94}
      x2={70}
      y2={272}
      className="ck-stroke-border"
      strokeWidth={1.5}
      strokeDasharray="4 4"
    />
    <line
      x1={570}
      y1={94}
      x2={570}
      y2={272}
      className="ck-stroke-border"
      strokeWidth={1.5}
      strokeDasharray="4 4"
    />
    <Actor x={70} y={38} emoji="👩" name="Alice 承诺方" tone="data" />
    <Actor x={570} y={38} emoji="👨" name="Bob 验证方" tone="public" />

    <Arrow
      x1={76}
      y1={124}
      x2={564}
      y2={124}
      tone="hash"
      label="① 承诺 Commit：发送 c = H(r ‖ m)"
    />
    <Box
      x={150}
      y={138}
      w={340}
      h={36}
      tone="muted"
      title="🔒 Bob 只拿到 c，看不出 m —— 隐藏性"
      size={13}
    />

    <Arrow x1={76} y1={212} x2={564} y2={212} tone="data" label="② 揭示 Reveal：公开 m 和 r" />
    <Box
      x={150}
      y={226}
      w={340}
      h={36}
      tone="public"
      title="✅ Bob 重算 H(r ‖ m) = c 才认 —— 绑定性"
      size={13}
    />
  </Figure>
);

/** 工具：哈希承诺 c = SHA-256(r ‖ m) */
export const CommitmentTool = () => {
  const [m, setM] = useState('正面');
  const [r, setR] = useState(() => toHex(randomBytes(16)));
  // null 表示照实揭示（与 m 同步）；否则是 Alice 改口后的说法
  const [claim, setClaim] = useState<string | null>(null);

  const commit = (msg: string) => toHex(sha256(concatBytes(fromHex(r), utf8(msg))));
  const c = useMemo(() => commit(m), [m, r]);
  const shown = claim == null ? m : claim;
  const c2 = useMemo(() => commit(shown), [shown, r]);
  const ok = c === c2;

  return (
    <Panel title="哈希承诺" desc="c = SHA-256(r ‖ m)：左边封信封，右边拆信封">
      <Cols>
        <Col title="① Alice 承诺" tone="data">
          <Field label="消息 m（暂时保密）">
            <TextIn value={m} onChange={setM} />
          </Field>
          <Field label="随机数 r（暂时保密）">
            <Out value={r} tone="key" />
          </Field>
          <Row>
            <Btn ghost onClick={() => setR(toHex(randomBytes(16)))}>
              换一个随机数
            </Btn>
          </Row>
          <Field label="承诺 c（现在就发给 Bob）">
            <Out value={c} tone="hash" />
          </Field>
        </Col>
        <Col title="② 揭示，Bob 校验" tone="public">
          <Field label="Alice 公开的消息" hint="改成“反面”试试">
            <TextIn value={shown} onChange={setClaim} />
          </Field>
          <Field label="Bob 重算 SHA-256(r ‖ 消息)">
            <Out value={c2} tone={ok ? 'public' : 'secret'} />
          </Field>
          <Row align="center">
            {ok ? (
              <Tag tone="public">✅ 与承诺一致，Alice 没有改口</Tag>
            ) : (
              <Tag tone="secret">❌ 对不上：Alice 想反悔，被识破</Tag>
            )}
            {claim != null && (
              <Btn ghost onClick={() => setClaim(null)}>
                照实揭示
              </Btn>
            )}
          </Row>
        </Col>
      </Cols>
      <Note>
        为什么要随机数 r？消息只有“正面 / 反面”两种时，Bob 把两种各哈希一次就能猜中 —— r
        负责“隐藏”。
      </Note>
    </Panel>
  );
};
