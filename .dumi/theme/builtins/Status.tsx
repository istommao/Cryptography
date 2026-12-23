import React from 'react';
import '../../../src/kit/kit.less';

const LEVELS: Record<string, [string, string]> = {
  ok: ['✅', '推荐使用'],
  warn: ['⚠️', '谨慎使用'],
  bad: ['⛔', '已不安全'],
  info: ['📚', '历史 / 教学'],
  new: ['🚀', '前沿'],
};

/**
 * 页首状态条：<Status level="ok">一句话结论</Status>
 * level: ok 推荐 | warn 谨慎/仅兼容 | bad 已不安全 | info 历史教学 | new 前沿
 * 可用 label 覆盖默认文案：<Status level="warn" label="仅限兼容">…</Status>
 */
export default ({
  level = 'info',
  label,
  children,
}: {
  level?: string;
  label?: string;
  children?: React.ReactNode;
}) => {
  const [icon, text] = LEVELS[level] || LEVELS.info;
  return (
    <div className={`ck-status ck-${LEVELS[level] ? level : 'info'}`}>
      <b>
        {icon} {label || text}
      </b>
      <span>{children}</span>
    </div>
  );
};
