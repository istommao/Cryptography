import React from 'react';
import { CommitmentFigure, CommitmentTool } from './commitment';
import { MerkleFigure, MerkleTool } from './merkle';
import { ShamirFigure, ShamirTool } from './shamir';
import { ZkpCaveFigure, SchnorrTool } from './zkp';
import { HeFigure, PaillierTool } from './he';
import { MpcFigure, MpcSumTool } from './mpc';

// 本板块的图解与在线工具登记表：
//   Markdown 中用 <Fig name="advanced/键名"></Fig> 与 <Tool name="advanced/键名"></Tool> 引用
export const figures: Record<string, React.ComponentType<any>> = {
  commitment: CommitmentFigure,
  merkle: MerkleFigure,
  shamir: ShamirFigure,
  'zkp-cave': ZkpCaveFigure,
  he: HeFigure,
  mpc: MpcFigure,
};

export const tools: Record<string, React.ComponentType<any>> = {
  commitment: CommitmentTool,
  merkle: MerkleTool,
  shamir: ShamirTool,
  schnorr: SchnorrTool,
  paillier: PaillierTool,
  'mpc-sum': MpcSumTool,
};
