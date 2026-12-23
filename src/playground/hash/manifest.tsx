import React from 'react';
import {
  HashIntroFigure,
  MerkleDamgardFigure,
  SpongeFigure,
  KeccakPadFigure,
  Blake3TreeFigure,
  Hash160Figure,
} from './figs';
import { AvalancheTool, BlakeTool } from './tools';

// 本板块的图解与在线工具登记表：
//   Markdown 中用 <Fig name="hash/键名"></Fig> 与 <Tool name="hash/键名"></Tool> 引用
export const figures: Record<string, React.ComponentType<any>> = {
  intro: HashIntroFigure,
  'merkle-damgard': MerkleDamgardFigure,
  sponge: SpongeFigure,
  'keccak-pad': KeccakPadFigure,
  'blake3-tree': Blake3TreeFigure,
  hash160: Hash160Figure,
};

export const tools: Record<string, React.ComponentType<any>> = {
  avalanche: AvalancheTool,
  blake: BlakeTool,
};
