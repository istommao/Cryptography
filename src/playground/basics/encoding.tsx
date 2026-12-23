import React, { useMemo, useState } from 'react';
import {
  Figure,
  Box,
  Txt,
  Panel,
  Field,
  TextIn,
  Seg,
  Out,
  Note,
  Err,
  utf8,
  toHex,
  fromHex,
  toB64,
  fromB64,
  toB64Url,
  toBits,
} from '../../kit';
import { toBase58 } from './algo';

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** 图解：3 个字节（24 位）重新切成 4 组 6 位 */
export const Base64Figure = () => {
  const text = 'Man';
  const bits = text
    .split('')
    .map((c) => c.charCodeAt(0).toString(2).padStart(8, '0'))
    .join('');
  const cell = 22;
  const x0 = 62;
  return (
    <Figure
      h={190}
      caption="Base64：每 3 个字节（24 位）重新切成 4 组，每组 6 位，查表得到 4 个可打印字符"
    >
      <Txt x={x0 - 10} y={43} anchor="end" bold size={12.5}>
        字节
      </Txt>
      <Txt x={x0 - 10} y={95} anchor="end" bold size={12.5}>
        比特
      </Txt>
      <Txt x={x0 - 10} y={150} anchor="end" bold size={12.5}>
        Base64
      </Txt>
      {text.split('').map((ch, i) => (
        <Box
          key={i}
          x={x0 + i * 8 * cell}
          y={18}
          w={8 * cell - 3}
          h={42}
          tone="data"
          title={`'${ch}'`}
          sub={`${ch.charCodeAt(0)} = 0x${ch.charCodeAt(0).toString(16).toUpperCase()}`}
          mono
        />
      ))}
      {bits.split('').map((b, i) => (
        <Box
          key={i}
          x={x0 + i * cell}
          y={78}
          w={cell - 3}
          h={26}
          r={5}
          tone={Math.floor(i / 6) % 2 ? 'hash' : 'key'}
          title={b}
          size={12.5}
          mono
        />
      ))}
      {[0, 1, 2, 3].map((g) => {
        const v = parseInt(bits.substr(g * 6, 6), 2);
        return (
          <Box
            key={g}
            x={x0 + g * 6 * cell}
            y={124}
            w={6 * cell - 3}
            h={44}
            tone={g % 2 ? 'hash' : 'key'}
            title={B64[v]}
            sub={`${bits.substr(g * 6, 6)} → ${v}`}
            mono
          />
        );
      })}
    </Figure>
  );
};

type InType = 'text' | 'hex' | 'b64';

/** 工具：文本 / Hex / Base64 互转，多路输出 */
export const EncodingTool = () => {
  const [type, setType] = useState<InType>('text');
  const [input, setInput] = useState('Hello, 密码学!');
  const { bytes, error } = useMemo(() => {
    try {
      const b = type === 'text' ? utf8(input) : type === 'hex' ? fromHex(input) : fromB64(input);
      return { bytes: b, error: '' };
    } catch (e: any) {
      return { bytes: null as Uint8Array | null, error: String(e.message || e) };
    }
  }, [type, input]);
  const text = useMemo(() => {
    if (!bytes) return '';
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch (e) {
      return '（不是合法的 UTF-8 文本）';
    }
  }, [bytes]);
  const b = bytes || new Uint8Array(0);
  const ok = !!bytes && b.length > 0;
  const switchTo = (t: InType) => {
    // 切换输入类型时，把当前内容换算成新类型，避免报错
    if (bytes) setInput(t === 'text' ? text : t === 'hex' ? toHex(bytes) : toB64(bytes));
    setType(t);
  };
  return (
    <Panel title="编码转换" desc="同一串字节的六种写法 —— 谁都能转回去，没有密钥">
      <Field label="输入的是" inline>
        <Seg
          value={type}
          onChange={switchTo}
          options={[
            { value: 'text', label: '文本' },
            { value: 'hex', label: 'Hex' },
            { value: 'b64', label: 'Base64' },
          ]}
        />
      </Field>
      <TextIn value={input} onChange={setInput} rows={2} mono />
      <Err>{error}</Err>
      <Field label="文本（UTF-8）" hint={ok ? `${b.length} 字节` : undefined}>
        <Out value={ok ? text : ''} tone="data" />
      </Field>
      <Field label="Hex 十六进制" hint="1 字节 → 2 字符">
        <Out value={ok ? toHex(b) : ''} />
      </Field>
      <Field label="Base64" hint="3 字节 → 4 字符，不足补 =">
        <Out value={ok ? toB64(b) : ''} />
      </Field>
      <Field label="Base64URL" hint="+ / 换成 - _，去掉 =">
        <Out value={ok ? toB64Url(b) : ''} />
      </Field>
      <Field label="Base58" hint="去掉易混淆的 0 O I l">
        <Out value={ok ? toBase58(b) : ''} />
      </Field>
      <Field label="二进制" hint={b.length > 12 ? '前 12 字节' : undefined}>
        <Out value={ok ? toBits(b.slice(0, 12)) : ''} copy={false} />
      </Field>
      <Note>
        中文在 UTF-8 里每个字占 3 个字节，所以"密码学"3 个字会变成 9 个字节、18 个 Hex 字符。
      </Note>
    </Panel>
  );
};
