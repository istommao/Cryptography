import React, { useEffect, useState } from 'react';

type Comp = React.ComponentType<any>;
type Manifest = { figures?: Record<string, Comp>; tools?: Record<string, Comp> };

// 各板块按需加载（每个板块一个异步 chunk），避免首屏把所有算法库一次性拉下来
const sections: Record<string, () => Promise<Manifest>> = {
  guide: () => import('./guide/manifest'),
  classical: () => import('./playground/classical/manifest'),
  basics: () => import('./playground/basics/manifest'),
  hash: () => import('./playground/hash/manifest'),
  mac: () => import('./playground/mac/manifest'),
  symmetric: () => import('./playground/symmetric/manifest'),
  kdf: () => import('./playground/kdf/manifest'),
  pubkey: () => import('./playground/pubkey/manifest'),
  gm: () => import('./playground/gm/manifest'),
  protocol: () => import('./playground/protocol/manifest'),
  pqc: () => import('./playground/pqc/manifest'),
  advanced: () => import('./playground/advanced/manifest'),
};

const loaded: Record<string, Comp> = {};

const missing =
  (kind: string, name: string): Comp =>
  () =>
    (
      <div className="ck-err">
        未找到 {kind}：{name}
      </div>
    );

const failed =
  (msg: string): Comp =>
  () =>
    <div className="ck-err">加载失败：{msg}</div>;

/**
 * 按名字渲染一个图解或工具。name 形如 "classical/caesar"（板块名/键名）。
 * 这里不用 React.lazy：项目里 react 与 react-dom 的大版本不一致，lazy 对象不兼容。
 */
export const Entry: React.FC<{ kind: 'figures' | 'tools'; name: string }> = ({ kind, name }) => {
  const id = `${kind}:${name}`;
  const [, bump] = useState(0);

  useEffect(() => {
    if (loaded[id]) return;
    let alive = true;
    const [sec, ...rest] = String(name).split('/');
    const key = rest.join('/');
    const load = sections[sec];
    const done = (c: Comp) => {
      loaded[id] = c;
      if (alive) bump((n) => n + 1);
    };
    if (!load) {
      done(missing(kind, name));
    } else {
      load().then(
        (m) => done((m[kind] && (m[kind] as any)[key]) || missing(kind, name)),
        (e) => done(failed(String((e && e.message) || e))),
      );
    }
    return () => {
      alive = false;
    };
  }, [id]);

  const C = loaded[id];
  return C ? <C /> : <div className="ck-loading" />;
};
