import React, { useMemo, useState } from 'react';
import { sha256 } from '@noble/hashes/sha256';
import { blake2b } from '@noble/hashes/blake2b';
import { blake2s } from '@noble/hashes/blake2s';
import { blake3 } from '@noble/hashes/blake3';
import { Panel, Row, Field, TextIn, Seg, Out, Note, Tag, utf8, toHex } from '../../kit';

/** 雪崩效应：改一个字符，SHA-256 约一半的比特翻转 */
export const AvalancheTool = () => {
  const [a, setA] = useState('hello world');
  const [b, setB] = useState('hello worle');
  const { ha, hb, diff, n } = useMemo(() => {
    const x = sha256(utf8(a));
    const y = sha256(utf8(b));
    const d: boolean[] = [];
    let cnt = 0;
    for (let i = 0; i < 32; i++) {
      for (let bit = 7; bit >= 0; bit--) {
        const f = ((x[i] ^ y[i]) >> bit) & 1;
        d.push(!!f);
        cnt += f;
      }
    }
    return { ha: toHex(x), hb: toHex(y), diff: d, n: cnt };
  }, [a, b]);
  return (
    <Panel title="雪崩效应" desc="只改一个字符，看看 256 个输出比特里有多少个翻转">
      <Row>
        <Field label="输入 A">
          <TextIn value={a} onChange={setA} mono />
        </Field>
        <Field label="输入 B">
          <TextIn value={b} onChange={setB} mono />
        </Field>
      </Row>
      <Field label="SHA-256(A)">
        <Out value={ha} tone="hash" />
      </Field>
      <Field label="SHA-256(B)">
        <Out value={hb} tone="hash" />
      </Field>
      <Field
        label="256 个比特逐位对比"
        hint={
          <>
            <Tag tone={n ? 'secret' : 'muted'}>
              翻转 {n} / 256 位（{((n / 256) * 100).toFixed(1)}%）
            </Tag>
          </>
        }
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(32, 1fr)',
            gap: 2,
          }}
        >
          {diff.map((d, i) => (
            <span
              key={i}
              title={`第 ${i + 1} 位${d ? '：不同' : '：相同'}`}
              style={{
                height: 12,
                borderRadius: 2,
                background: d ? 'var(--ck-secret-s)' : 'var(--ck-muted-s)',
              }}
            />
          ))}
        </div>
      </Field>
      <Note>
        红色 = 两个摘要在这一位上不同。理想的哈希函数：输入哪怕只差 1 比特，输出也有约 50%
        的比特翻转，且毫无规律可循。
      </Note>
    </Panel>
  );
};

/** BLAKE2b / BLAKE2s / BLAKE3 实时计算 */
export const BlakeTool = () => {
  const [text, setText] = useState('hello world');
  const [len, setLen] = useState<number>(32);
  const r = useMemo(() => {
    const m = utf8(text);
    return {
      b2b: toHex(blake2b(m)),
      b2s: toHex(blake2s(m)),
      b3: toHex(blake3(m, { dkLen: len })),
    };
  }, [text, len]);
  return (
    <Panel title="BLAKE2 / BLAKE3" desc="输入即计算，全部在浏览器本地完成">
      <Field label="输入文本">
        <TextIn value={text} onChange={setText} rows={2} mono />
      </Field>
      <Field label="BLAKE2b" hint="512 位 · 为 64 位 CPU 优化">
        <Out value={r.b2b} tone="hash" />
      </Field>
      <Field label="BLAKE2s" hint="256 位 · 为 32 位 / 嵌入式优化">
        <Out value={r.b2s} tone="hash" />
      </Field>
      <Row align="center">
        <Field label="BLAKE3 输出长度（XOF）" inline>
          <Seg
            value={len}
            onChange={setLen}
            options={[
              { value: 16, label: '16 字节' },
              { value: 32, label: '32 字节' },
              { value: 64, label: '64 字节' },
            ]}
          />
        </Field>
      </Row>
      <Field label="BLAKE3" hint="长输出的前缀 = 短输出">
        <Out value={r.b3} tone="hash" />
      </Field>
    </Panel>
  );
};
