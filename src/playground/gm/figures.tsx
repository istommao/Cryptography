import React from 'react';
import { Figure, Box, Txt, Tone } from '../../kit';

const ROWS: { id: string; use: string; intl: string; tone: Tone }[] = [
  { id: 'SM2', use: '椭圆曲线公钥：签名 · 密钥交换 · 加密', intl: 'ECDSA · ECDH', tone: 'public' },
  { id: 'SM3', use: '哈希函数：输出 256 位摘要', intl: 'SHA-256', tone: 'hash' },
  { id: 'SM4', use: '分组加密：128 位密钥、128 位分组', intl: 'AES-128', tone: 'key' },
];

/** 图解：国密家族与国际算法的对应关系，hot 为当前页面高亮的算法 */
const Family: React.FC<{ hot: string }> = ({ hot }) => (
  <Figure
    h={232}
    caption="国密（商用密码）是中国的国家标准算法族，与国际主流算法一一对应、强度相当"
  >
    <Txt x={75} y={22} muted size={12.5}>
      国密算法
    </Txt>
    <Txt x={300} y={22} muted size={12.5}>
      用途
    </Txt>
    <Txt x={545} y={22} muted size={12.5}>
      对应的国际算法
    </Txt>
    {ROWS.map((r, i) => {
      const y = 34 + i * 52;
      const tone: Tone = r.id === hot ? r.tone : 'muted';
      return (
        <React.Fragment key={r.id}>
          <Box x={20} y={y} w={110} h={42} tone={tone} title={r.id} />
          <Box x={142} y={y} w={316} h={42} tone={tone} title={r.use} size={13.5} />
          <Txt x={470} y={y + 26} muted size={14}>
            ≈
          </Txt>
          <Box x={482} y={y} w={138} h={42} tone={tone} title={r.intl} size={14} />
        </React.Fragment>
      );
    })}
    <Txt x={320} y={212} muted size={12.5}>
      家族里还有：SM9 标识密码（直接拿邮箱、手机号当公钥）· ZUC 祖冲之流密码（4G / 5G 通信）
    </Txt>
  </Figure>
);

export const FamilySm2 = () => <Family hot="SM2" />;
export const FamilySm3 = () => <Family hot="SM3" />;
export const FamilySm4 = () => <Family hot="SM4" />;
