import React from 'react';
import { FamilySm2, FamilySm3, FamilySm4 } from './figures';

// 本板块的图解与在线工具登记表：
//   Markdown 中用 <Fig name="gm/键名"></Fig> 与 <Tool name="gm/键名"></Tool> 引用
export const figures: Record<string, React.ComponentType<any>> = {
  'family-sm2': FamilySm2,
  'family-sm3': FamilySm3,
  'family-sm4': FamilySm4,
};

export const tools: Record<string, React.ComponentType<any>> = {};
