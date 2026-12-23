import React, { useEffect, useRef, useState } from 'react';
import { ecb, cbc, ctr } from '@noble/ciphers/aes';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  Dot,
  G,
  Panel,
  Row,
  Field,
  TextIn,
  Btn,
  Note,
  randomBytes,
} from '../../kit';
import './symmetric.less';

const ROW = { p: 40, x: 90, e: 112, c: 172 }; // 各层的 y

/** 图解：ECB / CBC / CTR 三种模式对比 */
export const ModesFigure = () => (
  <Figure h={246} caption="同样是 AES，把分组“串”起来的方式不同，安全性天差地别">
    {/* ───── ECB ───── */}
    <Txt x={105} y={22} bold>
      ECB · 各块独立
    </Txt>
    {[20, 110].map((x, i) => (
      <React.Fragment key={x}>
        <Box x={x} y={ROW.p} w={80} h={30} tone="data" title={`P${i + 1}`} size={13} mono />
        <Arrow x1={x + 40} y1={72} x2={x + 40} y2={110} />
        <Box x={x} y={ROW.e} w={80} h={30} tone="key" title="🔑 AES" size={13} />
        <Arrow x1={x + 40} y1={144} x2={x + 40} y2={170} />
        <Box x={x} y={ROW.c} w={80} h={30} tone="cipher" title={`C${i + 1}`} size={13} mono />
      </React.Fragment>
    ))}
    <Txt x={105} y={228} tone="secret" size={12.5}>
      相同明文块 → 相同密文块
    </Txt>

    <G dashed>
      <line className="ck-stroke ck-stroke-border" x1={214} y1={12} x2={214} y2={236} />
      <line className="ck-stroke ck-stroke-border" x1={432} y1={12} x2={432} y2={236} />
    </G>

    {/* ───── CBC ───── */}
    <Txt x={330} y={22} bold>
      CBC · 环环相扣
    </Txt>
    {[240, 340].map((x, i) => (
      <React.Fragment key={x}>
        <Box x={x} y={ROW.p} w={80} h={30} tone="data" title={`P${i + 1}`} size={13} mono />
        <Arrow x1={x + 40} y1={72} x2={x + 40} y2={79} head={false} />
        <Dot x={x + 40} y={ROW.x} r={10} title="+" size={15} />
        <Arrow x1={x + 40} y1={101} x2={x + 40} y2={110} />
        <Box x={x} y={ROW.e} w={80} h={30} tone="key" title="🔑 AES" size={13} />
        <Arrow x1={x + 40} y1={144} x2={x + 40} y2={170} />
        <Box x={x} y={ROW.c} w={80} h={30} tone="cipher" title={`C${i + 1}`} size={13} mono />
      </React.Fragment>
    ))}
    <Txt x={232} y={95} size={12.5} bold>
      IV
    </Txt>
    <Arrow x1={243} y1={90} x2={268} y2={90} />
    {/* C1 绕回去参与第二块 */}
    <Arrow x1={322} y1={187} x2={330} y2={187} head={false} tone="cipher" />
    <Arrow x1={330} y1={187} x2={330} y2={90} head={false} tone="cipher" />
    <Arrow x1={330} y1={90} x2={368} y2={90} tone="cipher" />
    <Txt x={330} y={228} muted size={12.5}>
      IV 须随机；加密不能并行
    </Txt>

    {/* ───── CTR ───── */}
    <Txt x={540} y={22} bold>
      CTR · 计数器变密钥流
    </Txt>
    {[450, 550].map((x, i) => (
      <React.Fragment key={x}>
        <Box x={x} y={ROW.p} w={80} h={30} title={`nonce‖${i + 1}`} size={12.5} mono />
        <Arrow x1={x + 40} y1={72} x2={x + 40} y2={90} />
        <Box x={x} y={92} w={80} h={30} tone="key" title="🔑 AES" size={13} />
        <Arrow x1={x + 40} y1={124} x2={x + 40} y2={138} />
        <Dot x={x + 40} y={150} r={10} title="+" size={15} />
        <Arrow x1={x + 40} y1={161} x2={x + 40} y2={170} />
        <Box x={x} y={ROW.c} w={80} h={30} tone="cipher" title={`C${i + 1}`} size={13} mono />
        <Txt x={x + 7} y={155} tone="data" size={12.5} bold mono>
          {`P${i + 1}`}
        </Txt>
        <Arrow x1={x + 17} y1={150} x2={x + 29} y2={150} tone="data" />
      </React.Fragment>
    ))}
    <Txt x={540} y={228} muted size={12.5}>
      可并行；nonce 绝不能重复
    </Txt>
  </Figure>
);

// ───────────────────────── ECB 企鹅 ─────────────────────────

const W = 160;
const H = 112; // W*H*4 是 16 的倍数

/** 在 canvas 上自绘一幅大色块图案（颜色是图像内容本身，与主题无关） */
function drawPattern(ctx: CanvasRenderingContext2D, text: string) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2f6fed';
  ctx.beginPath();
  ctx.arc(44, 50, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(44, 50, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b01e';
  ctx.fillRect(96, 16, 48, 40);
  ctx.fillStyle = '#e0523f';
  ctx.beginPath();
  ctx.moveTo(120, 64);
  ctx.lineTo(150, 100);
  ctx.lineTo(90, 100);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1b1f2a';
  ctx.font = 'bold 22px sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text.slice(0, 5), 8, 106);
}

const Canvas: React.FC<{ title: string; sub: string; pixels: Uint8ClampedArray | null }> = ({
  title,
  sub,
  pixels,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current && ref.current.getContext('2d');
    if (!ctx || !pixels) return;
    const img = ctx.createImageData(W, H);
    img.data.set(pixels);
    for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255; // 显示时强制不透明
    ctx.putImageData(img, 0, 0);
  }, [pixels]);
  return (
    <div className="sym-canvas">
      <span>{title}</span>
      <canvas ref={ref} width={W} height={H} />
      <small>{sub}</small>
    </div>
  );
};

/** 工具：同一幅图分别用 ECB / CBC / CTR 加密像素 */
export const EcbPenguinTool = () => {
  const [text, setText] = useState('ECB');
  const [seed, setSeed] = useState(0);
  const [imgs, setImgs] = useState<Record<string, Uint8ClampedArray | null>>({
    raw: null,
    ecb: null,
    cbc: null,
    ctr: null,
  });

  useEffect(() => {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    drawPattern(ctx, text);
    const raw = ctx.getImageData(0, 0, W, H).data;
    const bytes = new Uint8Array(raw.buffer.slice(0));
    const key = randomBytes(32);
    const iv = randomBytes(16);
    const wrap = (b: Uint8Array) => new Uint8ClampedArray(b.buffer, b.byteOffset, b.length);
    setImgs({
      raw: new Uint8ClampedArray(raw),
      ecb: wrap(ecb(key, { disablePadding: true }).encrypt(bytes)),
      cbc: wrap(cbc(key, iv, { disablePadding: true }).encrypt(bytes)),
      ctr: wrap(ctr(key, iv).encrypt(bytes)),
    });
  }, [text, seed]);

  return (
    <Panel
      title="ECB 企鹅效应"
      desc="把图片的像素当作明文，用同一把 AES-256 密钥加密后再当作图片显示"
    >
      <Row>
        <Field label="图案里的文字（最多 5 个字符）">
          <TextIn value={text} onChange={setText} maxLength={5} />
        </Field>
        <Btn ghost onClick={() => setSeed(seed + 1)}>
          换一把密钥
        </Btn>
      </Row>
      <div className="sym-canvases">
        <Canvas title="原图" sub="明文像素" pixels={imgs.raw} />
        <Canvas title="AES-ECB ⛔" sub="轮廓一览无余" pixels={imgs.ecb} />
        <Canvas title="AES-CBC" sub="看起来像噪声" pixels={imgs.cbc} />
        <Canvas title="AES-CTR" sub="看起来像噪声" pixels={imgs.ctr} />
      </div>
      <Note>
        ECB 下，颜色相同的区域 → 相同的明文块 → 相同的密文块，所以形状原样保留。这个现象因一张被 ECB
        加密的企鹅图而出名。
      </Note>
    </Panel>
  );
};
