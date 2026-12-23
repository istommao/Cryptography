/**
 * Crypto Kit —— 全站图解（SVG）与在线工具（表单）的基础组件。
 *
 * 图解：<Figure> 里放 <Box> <Arrow> <Txt> 等，坐标系默认 640 宽（正文栏实际约 530~760px，字别太小）。
 * 工具：<Panel> 里放 <Row> <Field> <TextIn> <Seg> <Out> 等。
 * 颜色语义（tone）全站统一：
 *   data 明文/数据(蓝)  cipher 密文(紫)  key 对称密钥(黄)
 *   secret 私钥/秘密(红) public 公钥/公开(绿) hash 摘要/MAC(青)
 *   plain 中性  muted 弱化  primary 强调
 */
import React, { useEffect, useRef, useState } from 'react';
import './kit.less';

export * from './bytes';

export type Tone =
  | 'plain'
  | 'data'
  | 'cipher'
  | 'key'
  | 'secret'
  | 'public'
  | 'hash'
  | 'muted'
  | 'primary';

const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(' ');

// ───────────────────────── 图解 ─────────────────────────

export const Figure: React.FC<{
  /** viewBox 宽，默认 640 */
  w?: number;
  h: number;
  caption?: React.ReactNode;
  /** 最大显示宽度(px)，默认等于 w */
  maxWidth?: number;
  children?: React.ReactNode;
}> = ({ w = 640, h, caption, maxWidth, children }) => (
  <figure className="ck-fig">
    <svg viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: maxWidth || w }} role="img">
      {children}
    </svg>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
);

/** 圆角方框：title 居中加粗，sub 为第二行小字 */
export const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: Tone;
  title?: React.ReactNode;
  sub?: React.ReactNode;
  r?: number;
  mono?: boolean;
  dashed?: boolean;
  /** 标题字号，默认 15 */
  size?: number;
  children?: React.ReactNode;
}> = ({ x, y, w, h, tone = 'plain', title, sub, r = 8, mono, dashed, size, children }) => {
  const cy = y + h / 2;
  return (
    <g className={cx('ck-g ck-box', `ck-t-${tone}`, dashed && 'ck-dashed')}>
      <rect x={x} y={y} width={w} height={h} rx={r} />
      {title != null && (
        <text
          className={cx('ck-box-title', mono && 'ck-mono')}
          x={x + w / 2}
          y={sub != null ? cy - 4 : cy + 5}
          textAnchor="middle"
          style={size ? { fontSize: size } : undefined}
        >
          {title}
        </text>
      )}
      {sub != null && (
        <text
          className={cx('ck-box-sub', mono && 'ck-mono')}
          x={x + w / 2}
          y={title != null ? cy + 14 : cy + 4}
          textAnchor="middle"
        >
          {sub}
        </text>
      )}
      {children}
    </g>
  );
};

/** 圆形节点（人物、状态点） */
export const Dot: React.FC<{
  x: number;
  y: number;
  r?: number;
  tone?: Tone;
  title?: React.ReactNode;
  size?: number;
}> = ({ x, y, r = 22, tone = 'plain', title, size }) => (
  <g className={cx('ck-g ck-box', `ck-t-${tone}`)}>
    <circle cx={x} cy={y} r={r} />
    {title != null && (
      <text
        className="ck-box-title"
        x={x}
        y={y + 5}
        textAnchor="middle"
        style={size ? { fontSize: size } : undefined}
      >
        {title}
      </text>
    )}
  </g>
);

/** 人物：圆形头像 + 名字（Alice 👩 / Bob 👨 / 窃听者 Eve 🕵️ / 服务器 🖥️ …） */
export const Actor: React.FC<{
  x: number;
  y: number;
  emoji: string;
  name?: React.ReactNode;
  tone?: Tone;
  r?: number;
}> = ({ x, y, emoji, name, tone = 'plain', r = 22 }) => (
  <g className={cx('ck-g ck-box', `ck-t-${tone}`)}>
    <circle cx={x} cy={y} r={r} />
    <text x={x} y={y + r * 0.32} textAnchor="middle" style={{ fontSize: r }}>
      {emoji}
    </text>
    {name != null && (
      <text
        className="ck-box-title"
        x={x}
        y={y + r + 17}
        textAnchor="middle"
        style={{ fontSize: 13 }}
      >
        {name}
      </text>
    )}
  </g>
);

/** 自由文字 */
export const Txt: React.FC<{
  x: number;
  y: number;
  size?: number;
  tone?: Tone;
  anchor?: 'start' | 'middle' | 'end';
  bold?: boolean;
  mono?: boolean;
  muted?: boolean;
  children?: React.ReactNode;
}> = ({ x, y, size, tone, anchor = 'middle', bold, mono, muted, children }) => (
  <text
    className={cx(
      'ck-g ck-txt',
      tone && `ck-t-${tone} ck-toned`,
      bold && 'ck-bold',
      mono && 'ck-mono',
      muted && 'ck-is-muted',
    )}
    x={x}
    y={y}
    textAnchor={anchor}
    style={size ? { fontSize: size } : undefined}
  >
    {children}
  </text>
);

/**
 * 箭头。bend 为弯曲量（像素，正负决定方向）；label 自动放在中点。
 * head=false 时为普通连线；both 为双向箭头。
 */
export const Arrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: React.ReactNode;
  tone?: Tone;
  dashed?: boolean;
  both?: boolean;
  head?: boolean;
  bend?: number;
  /** label 相对中点的偏移 */
  dx?: number;
  dy?: number;
}> = ({ x1, y1, x2, y2, label, tone, dashed, both, head = true, bend = 0, dx = 0, dy = -6 }) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  // 控制点：中点沿法线偏移 bend
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  const cxp = mx + nx * bend * 2;
  const cyp = my + ny * bend * 2;
  const d = bend ? `M${x1},${y1} Q${cxp},${cyp} ${x2},${y2}` : `M${x1},${y1} L${x2},${y2}`;
  const headAt = (px: number, py: number, fx: number, fy: number) => {
    const a = Math.atan2(py - fy, px - fx);
    const s = 8;
    const p = (ang: number, r: number) =>
      `${(px + Math.cos(ang) * r).toFixed(1)},${(py + Math.sin(ang) * r).toFixed(1)}`;
    return (
      <polygon points={`${px},${py} ${p(a + Math.PI - 0.42, s)} ${p(a + Math.PI + 0.42, s)}`} />
    );
  };
  const lx = (bend ? mx + nx * bend : mx) + dx;
  const ly = (bend ? my + ny * bend : my) + dy;
  return (
    <g className={cx('ck-g ck-arrow', tone && `ck-t-${tone} ck-toned`, dashed && 'ck-dashed')}>
      <path d={d} />
      {head && headAt(x2, y2, bend ? cxp : x1, bend ? cyp : y1)}
      {head && both && headAt(x1, y1, bend ? cxp : x2, bend ? cyp : y2)}
      {label != null && (
        <text x={lx} y={ly} textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  );
};

/** 给任意 SVG 元素套上 tone：内部用 className="ck-shape" / "ck-stroke" / "ck-fill" 取色 */
export const G: React.FC<{ tone?: Tone; dashed?: boolean; children?: React.ReactNode }> = ({
  tone = 'plain',
  dashed,
  children,
}) => <g className={cx('ck-g', `ck-t-${tone}`, dashed && 'ck-dashed')}>{children}</g>;

// ───────────────────────── 在线工具 ─────────────────────────

export const Panel: React.FC<{
  title?: React.ReactNode;
  desc?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ title, desc, children }) => (
  <section className="ck-panel">
    <div className="ck-panel-head">
      <span>🧪 {title || '动手试'}</span>
      {desc && <small>{desc}</small>}
    </div>
    <div className="ck-panel-body">{children}</div>
  </section>
);

export const Row: React.FC<{
  align?: 'end' | 'center' | 'top';
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ align = 'end', children, style }) => (
  <div className={cx('ck-row', align !== 'end' && `ck-${align}`)} style={style}>
    {children}
  </div>
);

/** 等宽多栏（如 Alice | Bob 并排），窄屏自动折行 */
export const Cols: React.FC<{ min?: number; children?: React.ReactNode }> = ({
  min = 240,
  children,
}) => (
  <div
    className="ck-cols"
    style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))` }}
  >
    {children}
  </div>
);

/** 一栏：带小标题的纵向分组，放在 <Cols> 里 */
export const Col: React.FC<{
  title?: React.ReactNode;
  tone?: Tone;
  children?: React.ReactNode;
}> = ({ title, tone, children }) => (
  <div className={cx('ck-col', tone && `ck-t-${tone}`)}>
    {title && <div className="ck-col-title">{title}</div>}
    {children}
  </div>
);

/** 紧凑的"名称：值"列表 */
export const KV: React.FC<{ items: [React.ReactNode, React.ReactNode][]; mono?: boolean }> = ({
  items,
  mono = true,
}) => (
  <dl className="ck-kv">
    {items.map(([k, v], i) => (
      <React.Fragment key={i}>
        <dt>{k}</dt>
        <dd className={mono ? 'ck-mono' : undefined}>{v}</dd>
      </React.Fragment>
    ))}
  </dl>
);

export const Field: React.FC<{
  label?: React.ReactNode;
  hint?: React.ReactNode;
  inline?: boolean;
  /** flex-basis，如 '100%' / 240 */
  basis?: number | string;
  children?: React.ReactNode;
}> = ({ label, hint, inline, basis, children }) => (
  <label
    className={cx('ck-field', inline && 'ck-inline')}
    style={basis != null ? { flexBasis: basis } : undefined}
  >
    {(label || hint) && (
      <span className="ck-field-label">
        <span>{label}</span>
        {hint && <small>{hint}</small>}
      </span>
    )}
    {children}
  </label>
);

export const TextIn: React.FC<{
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  mono?: boolean;
  /** >1 时渲染为多行文本框 */
  rows?: number;
  maxLength?: number;
  style?: React.CSSProperties;
}> = ({ value, onChange, placeholder, mono, rows = 1, maxLength, style }) =>
  rows > 1 ? (
    <textarea
      className={cx('ck-input', mono && 'ck-mono')}
      rows={rows}
      value={value}
      placeholder={placeholder}
      maxLength={maxLength}
      spellCheck={false}
      style={style}
      onChange={(e) => onChange(e.target.value)}
    />
  ) : (
    <input
      className={cx('ck-input', mono && 'ck-mono')}
      value={value}
      placeholder={placeholder}
      maxLength={maxLength}
      spellCheck={false}
      style={style}
      onChange={(e) => onChange(e.target.value)}
    />
  );

export const NumIn: React.FC<{
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}> = ({ value, onChange, min, max, step }) => (
  <input
    className="ck-input ck-num"
    type="number"
    value={Number.isFinite(value) ? value : ''}
    min={min}
    max={max}
    step={step}
    onChange={(e) => {
      let v = Number(e.target.value);
      if (!Number.isFinite(v)) return;
      if (min != null && v < min) v = min;
      if (max != null && v > max) v = max;
      onChange(v);
    }}
  />
);

export const Range: React.FC<{
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  /** 自定义读数显示 */
  format?: (v: number) => React.ReactNode;
}> = ({ value, onChange, min, max, step = 1, format }) => (
  <span className="ck-range">
    <input
      type="range"
      value={value}
      min={min}
      max={max}
      step={step}
      onChange={(e) => onChange(Number(e.target.value))}
    />
    <output>{format ? format(value) : value}</output>
  </span>
);

type SegOpt<T> = T | { value: T; label: React.ReactNode };

/** 分段单选 */
export function Seg<T extends string | number>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: SegOpt<T>[];
}) {
  return (
    <span className="ck-seg">
      {options.map((o) => {
        const v = (typeof o === 'object' ? (o as any).value : o) as T;
        const l = typeof o === 'object' ? (o as any).label : String(o);
        return (
          <button
            type="button"
            key={String(v)}
            className={v === value ? 'ck-on' : undefined}
            onClick={() => onChange(v)}
          >
            {l}
          </button>
        );
      })}
    </span>
  );
}

export const Btn: React.FC<{
  onClick?: () => void;
  ghost?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
}> = ({ onClick, ghost, disabled, children }) => (
  <button
    type="button"
    className={cx('ck-btn', ghost && 'ck-ghost')}
    disabled={disabled}
    onClick={onClick}
  >
    {children}
  </button>
);

/** 只读输出块，带复制按钮 */
export const Out: React.FC<{
  value?: React.ReactNode;
  placeholder?: string;
  tone?: Tone;
  mono?: boolean;
  copy?: boolean;
  style?: React.CSSProperties;
}> = ({ value, placeholder = '—', tone, mono = true, copy = true, style }) => {
  const [done, setDone] = useState(false);
  const timer = useRef<any>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const empty = value == null || value === '';
  const canCopy = copy && !empty && typeof value === 'string';
  return (
    <div
      className={cx('ck-out', tone && `ck-t-${tone}`, mono && 'ck-mono', empty && 'ck-empty')}
      style={style}
    >
      {empty ? placeholder : value}
      {canCopy && (
        <button
          type="button"
          className="ck-copy"
          onClick={() => {
            const text = value as string;
            const ok = () => {
              setDone(true);
              clearTimeout(timer.current);
              timer.current = setTimeout(() => setDone(false), 1200);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(text).then(ok, () => {});
            }
          }}
        >
          {done ? '已复制' : '复制'}
        </button>
      )}
    </div>
  );
};

export const Note: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <div className="ck-note">{children}</div>
);

export const Err: React.FC<{ children?: React.ReactNode }> = ({ children }) =>
  children ? <div className="ck-err">⚠️ {children}</div> : null;

export const Tag: React.FC<{ tone?: Tone; children?: React.ReactNode }> = ({
  tone = 'plain',
  children,
}) => <span className={cx('ck-tag', `ck-t-${tone}`)}>{children}</span>;

/** 卡片网格（总览页、选型页用） */
export const Cards: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <div className="ck-cards">{children}</div>
);

export const Card: React.FC<{
  icon?: React.ReactNode;
  title: React.ReactNode;
  desc?: React.ReactNode;
  tone?: Tone;
  href?: string;
}> = ({ icon, title, desc, tone, href }) => {
  const inner = (
    <>
      {icon && <div className="ck-card-icon">{icon}</div>}
      <div className="ck-card-title">{title}</div>
      {desc && <div className="ck-card-desc">{desc}</div>}
    </>
  );
  const cls = cx('ck-card', tone && `ck-t-${tone}`);
  return href ? (
    <a className={cls} href={href}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  );
};

// ───────────────────────── Hooks ─────────────────────────

/**
 * 异步派生值：deps 变化时重新计算，自动丢弃过期结果并捕获异常。
 *   const { value, error, loading } = useAsync(() => sha256(text), [text]);
 */
export function useAsync<T>(
  fn: () => Promise<T> | T,
  deps: any[],
): { value: T | undefined; error: string; loading: boolean } {
  const [state, setState] = useState<{ value: T | undefined; error: string; loading: boolean }>({
    value: undefined,
    error: '',
    loading: true,
  });
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    Promise.resolve()
      .then(fn)
      .then(
        (value) => alive && setState({ value, error: '', loading: false }),
        (e) =>
          alive &&
          setState({ value: undefined, error: String((e && e.message) || e), loading: false }),
      );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}
