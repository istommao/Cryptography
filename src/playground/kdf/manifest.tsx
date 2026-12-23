import React from 'react';
import {
  PasswordEvolutionFigure,
  Pbkdf2Figure,
  BcryptFigure,
  MemoryHardFigure,
  Argon2Figure,
  HkdfFigure,
} from './figs';
import { Pbkdf2Tool, BcryptTool, ScryptTool, Argon2Tool } from './tools';

// 本板块的图解与在线工具登记表：
//   Markdown 中用 <Fig name="kdf/键名"></Fig> 与 <Tool name="kdf/键名"></Tool> 引用
export const figures: Record<string, React.ComponentType<any>> = {
  'password-evolution': PasswordEvolutionFigure,
  pbkdf2: Pbkdf2Figure,
  bcrypt: BcryptFigure,
  'memory-hard': MemoryHardFigure,
  argon2: Argon2Figure,
  hkdf: HkdfFigure,
};

export const tools: Record<string, React.ComponentType<any>> = {
  pbkdf2: Pbkdf2Tool,
  bcrypt: BcryptTool,
  scrypt: ScryptTool,
  argon2: Argon2Tool,
};
