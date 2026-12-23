import React from 'react';
import { QuantumImpactFigure, HndlFigure, MoscaTool } from './quantum';
import { LatticeFigure, LweTool } from './lattice';
import { KemFigure, MlkemTool } from './mlkem';
import { PqSigFigure, PqSigTool } from './mldsa';
import { HybridFigure, PqTimelineFigure, HybridTool } from './migration';

// 本板块的图解与在线工具登记表：
//   Markdown 中用 <Fig name="pqc/键名"></Fig> 与 <Tool name="pqc/键名"></Tool> 引用
export const figures: Record<string, React.ComponentType<any>> = {
  'quantum-impact': QuantumImpactFigure,
  hndl: HndlFigure,
  lattice: LatticeFigure,
  kem: KemFigure,
  'sig-family': PqSigFigure,
  hybrid: HybridFigure,
  timeline: PqTimelineFigure,
};

export const tools: Record<string, React.ComponentType<any>> = {
  mosca: MoscaTool,
  lwe: LweTool,
  mlkem: MlkemTool,
  sig: PqSigTool,
  hybrid: HybridTool,
};
