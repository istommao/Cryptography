import React, { useMemo, useState } from 'react';
import { sha256 } from '@noble/hashes/sha256';
import {
  Figure,
  Box,
  Arrow,
  Txt,
  G,
  Panel,
  Field,
  TextIn,
  Out,
  KV,
  Note,
  Tag,
  utf8,
  toHex,
  concatBytes,
} from '../../kit';
import type { Tone } from '../../kit';

// ───────────── 算法（RFC 6962 风格的域分隔：叶子 0x00，内部节点 0x01）─────────────

export const hashLeaf = (s: string) => sha256(concatBytes(new Uint8Array([0]), utf8(s)));
export const hashNode = (l: Uint8Array, r: Uint8Array) =>
  sha256(concatBytes(new Uint8Array([1]), l, r));

type Node = {
  hash: Uint8Array;
  x: number;
  level: number;
  left?: Node;
  right?: Node;
  parent?: Node;
};

/** 自底向上建树；某层落单的节点直接上移一层 */
export function buildTree(leaves: string[], width: number): Node[][] {
  const n = leaves.length;
  let cur: Node[] = leaves.map((s, i) => ({
    hash: hashLeaf(s),
    x: ((i + 0.5) * width) / n,
    level: 0,
  }));
  const levels = [cur];
  while (cur.length > 1) {
    const next: Node[] = [];
    for (let i = 0; i < cur.length; i += 2) {
      const l = cur[i];
      const r = cur[i + 1];
      const p: Node = r
        ? {
            hash: hashNode(l.hash, r.hash),
            x: (l.x + r.x) / 2,
            level: l.level + 1,
            left: l,
            right: r,
          }
        : { hash: l.hash, x: l.x, level: l.level + 1, left: l };
      l.parent = p;
      if (r) r.parent = p;
      next.push(p);
    }
    levels.push(next);
    cur = next;
  }
  return levels;
}

type Step = { side: 'L' | 'R'; node: Node };

/** 叶子到根的路径，以及沿途需要的兄弟哈希 */
export function proofOf(leaf: Node): { path: Node[]; steps: Step[] } {
  const path: Node[] = [leaf];
  const steps: Step[] = [];
  let cur = leaf;
  while (cur.parent) {
    const p = cur.parent;
    if (p.right) {
      steps.push(
        p.left === cur ? { side: 'R', node: p.right } : { side: 'L', node: p.left as Node },
      );
    }
    path.push(p);
    cur = p;
  }
  return { path, steps };
}

/** 验证者：只用叶子数据 + 兄弟哈希重算根 */
export function rootFromProof(leaf: string, steps: { side: 'L' | 'R'; hash: Uint8Array }[]) {
  let h = hashLeaf(leaf);
  for (const s of steps) h = s.side === 'L' ? hashNode(s.hash, h) : hashNode(h, s.hash);
  return h;
}

// ───────────── 图解（静态 4 叶子）─────────────

export const MerkleFigure = () => {
  const xs = [86, 242, 398, 554];
  const names = ['A', 'B', 'C', 'D'];
  const leafTone: Tone[] = ['muted', 'muted', 'data', 'key'];
  return (
    <Figure
      h={306}
      caption="要证明“交易 C 在树里”：只需黄色的 2 个兄弟哈希，沿蓝色路径一路算到根，对上就是真的"
    >
      <Box x={230} y={12} w={180} h={44} tone="public" title="根哈希 Root" sub="H( H_AB ‖ H_CD )" />

      <Arrow x1={164} y1={98} x2={286} y2={58} head={false} />
      <Arrow x1={476} y1={98} x2={354} y2={58} tone="data" head={false} />
      <Box x={94} y={100} w={140} h={40} tone="key" title="H_AB" sub="兄弟哈希 ②" />
      <Box x={406} y={100} w={140} h={40} tone="data" title="H_CD" sub="H( H_C ‖ H_D )" />

      {xs.map((x, i) => (
        <React.Fragment key={i}>
          <Arrow
            x1={x}
            y1={184}
            x2={i < 2 ? 164 + (i ? 20 : -20) : 476 + (i === 3 ? 20 : -20)}
            y2={142}
            tone={i === 2 ? 'data' : undefined}
            head={false}
          />
          <Box
            x={x - 56}
            y={186}
            w={112}
            h={40}
            tone={leafTone[i]}
            title={`H_${names[i]}`}
            sub={i === 3 ? '兄弟哈希 ①' : `H(交易 ${names[i]})`}
          />
          <Arrow x1={x} y1={262} x2={x} y2={230} tone={i === 2 ? 'data' : undefined} />
          <Box
            x={x - 44}
            y={264}
            w={88}
            h={30}
            tone={i === 2 ? 'data' : 'plain'}
            title={`交易 ${names[i]}`}
            size={13}
          />
        </React.Fragment>
      ))}
    </Figure>
  );
};

// ───────────── 工具：实时哈希树 + 包含证明 ─────────────

const MAX = 8;
const W = 640;
const BH = 28;
const GAP = 62;
const TOP = 14;

const clip = (s: string, n = 7) =>
  Array.from(s).length > n
    ? Array.from(s)
        .slice(0, n - 1)
        .join('') + '…'
    : s;

export const MerkleTool = () => {
  const [text, setText] = useState('tx1\ntx2\ntx3\ntx4\ntx5\ntx6\ntx7\ntx8');
  const [pick, setPick] = useState(2);

  const all = useMemo(
    () =>
      text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    [text],
  );
  const leaves = all.slice(0, MAX);
  const n = leaves.length;
  const sel = Math.min(pick, n - 1);

  const levels = useMemo(() => (n ? buildTree(leaves, W) : []), [leaves.join('\n')]);

  if (!n) {
    return (
      <Panel title="Merkle 树" desc="每行一个叶子；点击叶子查看它的包含证明">
        <Field label="叶子数据（每行一个，最多 8 个）">
          <TextIn value={text} onChange={setText} rows={4} mono />
        </Field>
        <Note>先输入至少一行数据。</Note>
      </Panel>
    );
  }

  const depth = levels.length;
  const root = levels[depth - 1][0];
  const { path, steps } = proofOf(levels[0][sel]);
  const onPath = new Set(path);
  const inProof = new Set(steps.map((s) => s.node));
  const yOf = (level: number) => TOP + (depth - 1 - level) * GAP;
  const bw = Math.min(88, W / n - 10);
  const H = yOf(0) + BH + 26 + 30;

  const toneOf = (nd: Node): Tone =>
    nd === root ? 'public' : onPath.has(nd) ? 'data' : inProof.has(nd) ? 'key' : 'muted';

  const rebuilt = rootFromProof(
    leaves[sel],
    steps.map((s) => ({ side: s.side, hash: s.node.hash })),
  );
  const ok = toHex(rebuilt) === toHex(root.hash);

  return (
    <Panel title="Merkle 树" desc="每行一个叶子；点击树里的叶子，查看它的包含证明">
      <Field label="叶子数据（每行一个，最多 8 个）" hint="改任意一个字，根哈希就变">
        <TextIn value={text} onChange={setText} rows={4} mono />
      </Field>

      <div className="ck-fig" style={{ margin: 0 }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: W }} role="img">
          {/* 连线 */}
          {levels.slice(0, depth - 1).map((lv) =>
            lv.map((nd, i) => {
              const p = nd.parent as Node;
              const hot = onPath.has(nd);
              return (
                <G key={`${nd.level}-${i}`} tone={hot ? 'data' : 'plain'}>
                  <line
                    className="ck-stroke"
                    x1={nd.x}
                    y1={yOf(nd.level)}
                    x2={p.x}
                    y2={yOf(p.level) + BH}
                    style={hot ? { strokeWidth: 2.2 } : undefined}
                  />
                </G>
              );
            }),
          )}
          {/* 节点 */}
          {levels.map((lv) =>
            lv.map((nd, i) => {
              const isRoot = nd === root;
              const w = isRoot && depth > 1 ? 132 : bw;
              const box = (
                <Box
                  x={nd.x - w / 2}
                  y={yOf(nd.level)}
                  w={w}
                  h={BH}
                  r={6}
                  tone={toneOf(nd)}
                  title={
                    isRoot && depth > 1
                      ? `根 ${toHex(nd.hash).slice(0, 8)}…`
                      : `${toHex(nd.hash).slice(0, 6)}…`
                  }
                  size={12}
                  mono
                />
              );
              if (nd.level > 0)
                return <React.Fragment key={`${nd.level}-${i}`}>{box}</React.Fragment>;
              return (
                <g key={`leaf-${i}`} onClick={() => setPick(i)} style={{ cursor: 'pointer' }}>
                  {box}
                  <Txt
                    x={nd.x}
                    y={yOf(0) + BH + 17}
                    size={12}
                    bold={i === sel}
                    muted={i !== sel}
                    mono
                  >
                    {clip(leaves[i])}
                  </Txt>
                </g>
              );
            }),
          )}
          {/* 图例 */}
          {(
            [
              ['data', '叶子到根的路径', 60],
              ['key', '证明要给的兄弟哈希', 250],
              ['public', '根哈希（公开）', 470],
            ] as [Tone, string, number][]
          ).map(([tone, label, x]) => (
            <G key={tone} tone={tone}>
              <rect className="ck-shape" x={x} y={H - 20} width={13} height={13} rx={3} />
              <text
                className="ck-txt"
                x={x + 20}
                y={H - 9}
                textAnchor="start"
                style={{ fontSize: 12 }}
              >
                {label}
              </text>
            </G>
          ))}
        </svg>
      </div>

      <KV
        items={[
          ['根哈希', toHex(root.hash)],
          ['要证明的叶子', `第 ${sel + 1} 个：${leaves[sel]}`],
          [
            `证明（${steps.length} 个哈希）`,
            steps.length ? (
              <span style={{ whiteSpace: 'pre-wrap' }}>
                {steps
                  .map((s) => `${s.side === 'L' ? '左' : '右'}兄弟 ${toHex(s.node.hash)}`)
                  .join('\n')}
              </span>
            ) : (
              '只有一个叶子，无需兄弟哈希'
            ),
          ],
        ]}
      />
      <div>
        {ok ? (
          <Tag tone="public">✅ 验证者只凭这个叶子 + {steps.length} 个哈希，重算出了同一个根</Tag>
        ) : (
          <Tag tone="secret">❌ 重算的根对不上</Tag>
        )}
      </div>
      <Field label="验证者重算的根">
        <Out value={toHex(rebuilt)} tone={ok ? 'public' : 'secret'} />
      </Field>
      <Note>
        {all.length > MAX && `只取前 ${MAX} 行。`}
        {n} 个叶子的证明只要 {steps.length} 个哈希；100 万个叶子也只要约 20
        个。落单的节点直接上移一层。
      </Note>
    </Panel>
  );
};
