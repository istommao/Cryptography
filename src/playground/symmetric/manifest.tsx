import React from 'react';
import { SameKeyFigure, BlockVsStreamFigure } from './overview';
import { FeistelFigure, DesTool } from './des';
import { AesRoundFigure, AesStepTool } from './aes-how';
import { ModesFigure, EcbPenguinTool } from './modes';
import { AeadFigure, NonceReuseFigure, AeadTool } from './aead';
import { ChaChaFigure, ChaChaTool } from './chacha';
import { AesKeyFigure, AesGcmPacketFigure } from './aes-extra';

// 本板块的图解与在线工具登记表：
//   Markdown 中用 <Fig name="symmetric/键名"></Fig> 与 <Tool name="symmetric/键名"></Tool> 引用
//   （aes/、chacha20/ 目录下的页面也引用这里的条目）
export const figures: Record<string, React.ComponentType<any>> = {
  'same-key': SameKeyFigure,
  'block-vs-stream': BlockVsStreamFigure,
  feistel: FeistelFigure,
  'aes-round': AesRoundFigure,
  'aes-key': AesKeyFigure,
  'aes-gcm-packet': AesGcmPacketFigure,
  modes: ModesFigure,
  aead: AeadFigure,
  'nonce-reuse': NonceReuseFigure,
  chacha: ChaChaFigure,
};

export const tools: Record<string, React.ComponentType<any>> = {
  des: DesTool,
  'aes-step': AesStepTool,
  'ecb-penguin': EcbPenguinTool,
  aead: AeadTool,
  chacha: ChaChaTool,
};
