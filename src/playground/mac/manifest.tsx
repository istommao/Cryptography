import React from 'react';
import { HmacFigure, LengthExtFigure, HmacTool } from './hmac';

// 本板块的图解与在线工具登记表：
//   Markdown 中用 <Fig name="mac/键名"></Fig> 与 <Tool name="mac/键名"></Tool> 引用
export const figures: Record<string, React.ComponentType<any>> = {
  hmac: HmacFigure,
  'length-extension': LengthExtFigure,
};

export const tools: Record<string, React.ComponentType<any>> = {
  hmac: HmacTool,
};
