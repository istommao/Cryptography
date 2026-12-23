import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Panel,
  Row,
  Field,
  Range,
  Seg,
  Btn,
  Out,
  Note,
  Cols,
  Col,
  toHex,
  randomBytes,
} from '../../kit';
import { makeLcg, uniformInt, uuidV4 } from './algo';

/** 图解：熵源 → CSPRNG → 各种秘密值 */
export const RandomFigure = () => (
  <Figure
    h={186}
    caption="操作系统不断收集物理世界的不可预测性（熵），再用密码学算法扩展成源源不断的安全随机数"
  >
    <Txt x={105} y={24} muted size={12.5}>
      熵源：不可预测的物理事件
    </Txt>
    <Box x={20} y={36} w={170} h={36} tone="plain" title="⌨️ 键盘 / 鼠标时序" size={13.5} />
    <Box x={20} y={82} w={170} h={36} tone="plain" title="💽 磁盘 / 网络中断" size={13.5} />
    <Box x={20} y={128} w={170} h={36} tone="plain" title="🌡️ 硬件噪声 RDRAND" size={13.5} />
    <Arrow x1={194} y1={54} x2={232} y2={88} />
    <Arrow x1={194} y1={100} x2={232} y2={100} />
    <Arrow x1={194} y1={146} x2={232} y2={112} />
    <Box x={236} y={62} w={168} h={76} tone="primary" title="系统 CSPRNG" sub="熵池 + 密码学扩展" />
    <Txt x={320} y={160} mono muted size={12}>
      crypto.getRandomValues()
    </Txt>
    <Arrow x1={408} y1={88} x2={446} y2={54} />
    <Arrow x1={408} y1={100} x2={446} y2={100} />
    <Arrow x1={408} y1={112} x2={446} y2={146} />
    <Txt x={535} y={24} muted size={12.5}>
      一切秘密的起点
    </Txt>
    <Box x={450} y={36} w={170} h={36} tone="key" title="🔑 密钥" size={13.5} />
    <Box x={450} y={82} w={170} h={36} tone="hash" title="🎲 Nonce / IV / 盐" size={13.5} />
    <Box x={450} y={128} w={170} h={36} tone="secret" title="🎫 会话令牌 / 验证码" size={13.5} />
  </Figure>
);

const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*-_=+';
const SIZE = 128;

/** 把 0/1 序列画成黑白位图；颜色取自主题变量，暗色模式下自动反转 */
const NoiseCanvas: React.FC<{ nextBit: () => number; version: number }> = ({
  nextBit,
  version,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const draw = useCallback(() => {
    const cv = ref.current;
    const ctx = cv && cv.getContext('2d');
    if (!cv || !ctx) return;
    const css = getComputedStyle(document.documentElement);
    ctx.fillStyle = css.getPropertyValue('--ck-bg').trim() || '#fff';
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.fillStyle = css.getPropertyValue('--ck-text').trim() || '#000';
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) if (nextBit()) ctx.fillRect(x, y, 1, 1);
  }, [nextBit]);
  useEffect(() => {
    draw();
    // 切换亮/暗主题时重画
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-prefers-color'],
    });
    return () => mo.disconnect();
  }, [draw, version]);
  return (
    <canvas
      ref={ref}
      width={SIZE}
      height={SIZE}
      style={{
        width: '100%',
        maxWidth: 256,
        aspectRatio: '1 / 1',
        imageRendering: 'pixelated',
        border: '1px solid var(--ck-border)',
        borderRadius: 6,
        alignSelf: 'center',
      }}
    />
  );
};

type Kind = 'bytes' | 'uuid' | 'password';

/** 工具：安全随机数生成 + LCG 对比 */
export const RandomTool = () => {
  const [kind, setKind] = useState<Kind>('bytes');
  const [len, setLen] = useState(32);
  const [n, setN] = useState(0);
  const [value, setValue] = useState('');
  useEffect(() => {
    if (kind === 'bytes') setValue(toHex(randomBytes(len)));
    else if (kind === 'uuid') setValue(uuidV4());
    else setValue(Array.from({ length: len }, () => CHARSET[uniformInt(CHARSET.length)]).join(''));
  }, [kind, len, n]);
  const entropy =
    kind === 'bytes'
      ? len * 8
      : kind === 'uuid'
      ? 122
      : Math.floor(len * Math.log2(CHARSET.length));

  // 位图对比：每次重画都新建发生器
  const [ver, setVer] = useState(0);
  const lcgBit = useMemo(() => {
    const next = makeLcg(Date.now()); // 反面教材：拿时间当种子
    return () => (next() >> 8) & 1; // 而且只取低位
  }, [ver]);
  const csBit = useMemo(() => {
    const buf = randomBytes((SIZE * SIZE) / 8);
    let i = 0;
    return () => {
      const bit = (buf[i >> 3] >> (i & 7)) & 1;
      i = (i + 1) % (SIZE * SIZE);
      return bit;
    };
  }, [ver]);
  return (
    <Panel title="安全随机数" desc="全部由浏览器的 crypto.getRandomValues() 生成">
      <Row>
        <Field label="生成" inline>
          <Seg
            value={kind}
            onChange={(k) => {
              setKind(k);
              setLen(k === 'password' ? 20 : 32);
            }}
            options={[
              { value: 'bytes', label: '随机字节' },
              { value: 'uuid', label: 'UUID v4' },
              { value: 'password', label: '随机口令' },
            ]}
          />
        </Field>
        {kind !== 'uuid' && (
          <Field label={kind === 'bytes' ? '字节数' : '字符数'}>
            <Range value={len} onChange={setLen} min={8} max={64} />
          </Field>
        )}
        <Btn onClick={() => setN((x) => x + 1)}>🎲 再来一个</Btn>
      </Row>
      <Field label="结果" hint={`约 ${entropy} bit 熵`}>
        <Out value={value} tone="key" />
      </Field>
      <Note>
        随机口令用"拒绝采样"选字符，避免 <code>随机数 % 字符数</code> 带来的取模偏差。
      </Note>

      <Cols min={200}>
        <Col title="❌ 劣质 LCG 的低位" tone="secret">
          <NoiseCanvas nextBit={lcgBit} version={ver} />
          <Note>线性同余发生器：低位很快循环，画出来全是条纹。</Note>
        </Col>
        <Col title="✅ CSPRNG" tone="public">
          <NoiseCanvas nextBit={csBit} version={ver} />
          <Note>密码学安全随机数：看不出任何规律。</Note>
        </Col>
      </Cols>
      <Row>
        <Btn ghost onClick={() => setVer((v) => v + 1)}>
          重新生成两张位图
        </Btn>
      </Row>
    </Panel>
  );
};
