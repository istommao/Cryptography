import React from 'react';
import { Base64Figure, EncodingTool } from './encoding';
import { RandomFigure, RandomTool } from './random';

// 本板块的图解与在线工具登记表：
//   Markdown 中用 <Fig name="basics/键名"></Fig> 与 <Tool name="basics/键名"></Tool> 引用
export const figures: Record<string, React.ComponentType<any>> = {
  base64: Base64Figure,
  random: RandomFigure,
};

export const tools: Record<string, React.ComponentType<any>> = {
  encoding: EncodingTool,
  random: RandomTool,
};
