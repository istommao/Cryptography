import React from 'react';
import { CaesarFigure, CaesarTool } from './caesar';
import { SubstitutionFigure, SubstitutionTool } from './substitution';
import { VigenereFigure, VigenereTool } from './vigenere';
import { RailFenceFigure, RailFenceTool } from './transposition';
import { EnigmaFigure, EnigmaTool } from './enigma';
import { XorFigure, OtpTool } from './otp';

// 本板块的图解与在线工具登记表：
//   Markdown 中用 <Fig name="classical/键名"></Fig> 与 <Tool name="classical/键名"></Tool> 引用
export const figures: Record<string, React.ComponentType<any>> = {
  caesar: CaesarFigure,
  substitution: SubstitutionFigure,
  vigenere: VigenereFigure,
  'rail-fence': RailFenceFigure,
  enigma: EnigmaFigure,
  xor: XorFigure,
};

export const tools: Record<string, React.ComponentType<any>> = {
  caesar: CaesarTool,
  substitution: SubstitutionTool,
  vigenere: VigenereTool,
  'rail-fence': RailFenceTool,
  enigma: EnigmaTool,
  otp: OtpTool,
};
