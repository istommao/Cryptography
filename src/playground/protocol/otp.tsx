import React, { useEffect, useMemo, useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Panel,
  Row,
  Field,
  TextIn,
  NumIn,
  Btn,
  Out,
  Seg,
  KV,
  Note,
  Err,
  randomBytes,
} from '../../kit';
import { base32Decode, base32Encode, hotp, OtpAlg } from './lib';

/** 图解：HOTP / TOTP 的计算流程 */
export const OtpFigure = () => (
  <Figure
    h={218}
    caption="HOTP 的计数器每用一次 +1；TOTP 把计数器换成「现在是第几个 30 秒」。手机和服务器各算一遍，对得上就通过"
  >
    <Box x={20} y={18} w={164} h={50} tone="key" title="🔑 共享密钥 K" sub="扫码时存进手机" />
    <Box x={20} y={90} w={164} h={50} tone="data" title="计数器 C" sub="⌊Unix 时间 ÷ 30⌋" />
    <Arrow x1={184} y1={43} x2={250} y2={70} />
    <Arrow x1={184} y1={115} x2={250} y2={88} />
    <Box x={250} y={54} w={136} h={50} title="HMAC-SHA1" sub="HMAC(K, C)" />
    <Arrow x1={386} y1={79} x2={452} y2={79} />
    <Box x={452} y={54} w={168} h={50} tone="hash" title="20 字节 MAC" sub="每个时间片都不同" />

    <Arrow x1={536} y1={104} x2={536} y2={150} />
    <Box x={452} y={150} w={168} h={50} title="动态截断" sub="挑 4 字节，取 31 bit" />
    <Arrow x1={452} y1={175} x2={386} y2={175} />
    <Box x={250} y={150} w={136} h={50} title="mod 10⁶" sub="只留后 6 位" />
    <Arrow x1={250} y1={175} x2={184} y2={175} />
    <Box x={20} y={150} w={164} h={50} tone="primary" title="492 039" mono size={21} />
  </Figure>
);

// ───────────────────────── 工具 ─────────────────────────

const PERIOD = 30;

const pretty = (code: string) => {
  const h = Math.ceil(code.length / 2);
  return `${code.slice(0, h)} ${code.slice(h)}`;
};

export const OtpTool = () => {
  const [mode, setMode] = useState<'totp' | 'hotp'>('totp');
  const [secret, setSecret] = useState('JBSWY3DPEHPK3PXP');
  const [digits, setDigits] = useState<6 | 8>(6);
  const [alg, setAlg] = useState<OtpAlg>('SHA1');
  const [counter, setCounter] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  const sec = Math.floor(now / 1000);
  const step = Math.floor(sec / PERIOD);
  const left = PERIOD - (sec % PERIOD);
  const c = mode === 'totp' ? step : counter;

  const res = useMemo(() => {
    try {
      const key = base32Decode(secret);
      return {
        cur: hotp(key, c, digits, alg),
        prev: c > 0 ? hotp(key, c - 1, digits, alg).code : '',
        next: hotp(key, c + 1, digits, alg).code,
        keyLen: key.length,
        error: '',
      };
    } catch (e: any) {
      return { cur: null, prev: '', next: '', keyLen: 0, error: String((e && e.message) || e) };
    }
  }, [secret, c, digits, alg]);

  const d = res.cur;
  const uri =
    mode === 'totp'
      ? `otpauth://totp/Demo:alice?secret=${secret.replace(
          /[\s-]/g,
          '',
        )}&issuer=Demo&algorithm=${alg}&digits=${digits}&period=${PERIOD}`
      : `otpauth://hotp/Demo:alice?secret=${secret.replace(
          /[\s-]/g,
          '',
        )}&issuer=Demo&algorithm=${alg}&digits=${digits}&counter=${counter}`;

  return (
    <Panel title="动态验证码生成器" desc="和 Google Authenticator 等 App 算法相同，可以拿它对一对">
      <Row>
        <Field label="模式" inline>
          <Seg
            value={mode}
            onChange={setMode}
            options={[
              { value: 'totp', label: 'TOTP 基于时间' },
              { value: 'hotp', label: 'HOTP 基于计数' },
            ]}
          />
        </Field>
        <Field label="位数" inline>
          <Seg value={digits} onChange={setDigits} options={[6, 8]} />
        </Field>
        <Field label="哈希" inline>
          <Seg value={alg} onChange={setAlg} options={['SHA1', 'SHA256', 'SHA512']} />
        </Field>
      </Row>
      <Row>
        <Field label="共享密钥（Base32）" hint={res.keyLen ? `${res.keyLen} 字节` : ''}>
          <TextIn value={secret} onChange={setSecret} mono />
        </Field>
        <Btn ghost onClick={() => setSecret(base32Encode(randomBytes(20)))}>
          随机生成
        </Btn>
      </Row>
      {mode === 'hotp' && (
        <Row>
          <Field label="计数器 C" inline>
            <NumIn value={counter} onChange={(v) => setCounter(Math.floor(v))} min={0} />
          </Field>
          <Btn onClick={() => setCounter((n) => n + 1)}>按一下令牌（C + 1）</Btn>
        </Row>
      )}
      <Err>{res.error}</Err>

      {d && (
        <>
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 10,
              border: '1px solid var(--ck-border)',
              background: 'var(--ck-panel)',
              textAlign: 'center',
            }}
          >
            <div
              className="ck-mono"
              style={{
                fontSize: 38,
                fontWeight: 700,
                letterSpacing: 4,
                lineHeight: 1.3,
                color: 'var(--ck-primary)',
              }}
            >
              {pretty(d.code)}
            </div>
            {mode === 'totp' && (
              <>
                <div
                  style={{
                    height: 6,
                    margin: '8px auto 6px',
                    maxWidth: 260,
                    borderRadius: 3,
                    background: 'var(--ck-border)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${(left / PERIOD) * 100}%`,
                      borderRadius: 3,
                      background: left <= 5 ? 'var(--ck-secret-s)' : 'var(--ck-primary)',
                      transition: 'width 0.5s linear',
                    }}
                  />
                </div>
                <div className="ck-note">{left} 秒后换下一个</div>
              </>
            )}
            <div className="ck-note">
              {res.prev && <>上一个 {pretty(res.prev)} · </>}下一个 {pretty(res.next)}
            </div>
          </div>

          <Field label="一步步算出来">
            <KV
              items={[
                [
                  '① 计数器 C',
                  mode === 'totp' ? `⌊${sec} ÷ ${PERIOD}⌋ = ${d.counter}` : String(d.counter),
                ],
                [`② HMAC-${alg}`, d.mac],
                [
                  '③ 偏移量',
                  `MAC 最后 4 bit = ${d.offset} → 从第 ${d.offset} 字节起取 4 字节：${d.slice}`,
                ],
                ['④ 去掉最高位', String(d.num)],
                [`⑤ mod 10^${digits}`, d.code],
              ]}
            />
          </Field>
          <Field label="二维码里装的就是这串 URI">
            <Out value={uri} />
          </Field>
        </>
      )}
      <Note>
        {mode === 'totp'
          ? '服务器一般会同时接受相邻的 ±1 个时间片，容忍手机时钟的小误差。'
          : 'HOTP 用一次计数器就 +1；服务器会向后多试几个值，防止令牌空按后失步。'}
      </Note>
    </Panel>
  );
};
