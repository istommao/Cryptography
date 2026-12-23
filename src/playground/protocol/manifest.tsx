import React from 'react';
import { EnvelopeFigure, EnvelopeTool } from './envelope';
import { CertFigure, ChainFigure, Asn1Tool } from './x509';
import { HandshakeFigure, RolesFigure, SuiteTool } from './tls';
import { JwtFigure, JwtTool } from './jwt';
import { OtpFigure, OtpTool } from './otp';
import { RatchetFigure, RatchetTool } from './signal';

// 本板块的图解与在线工具登记表：
//   Markdown 中用 <Fig name="protocol/键名"></Fig> 与 <Tool name="protocol/键名"></Tool> 引用
export const figures: Record<string, React.ComponentType<any>> = {
  envelope: EnvelopeFigure,
  'x509-cert': CertFigure,
  'x509-chain': ChainFigure,
  'tls-handshake': HandshakeFigure,
  'tls-roles': RolesFigure,
  jwt: JwtFigure,
  otp: OtpFigure,
  ratchet: RatchetFigure,
};

export const tools: Record<string, React.ComponentType<any>> = {
  envelope: EnvelopeTool,
  asn1: Asn1Tool,
  'tls-suite': SuiteTool,
  jwt: JwtTool,
  otp: OtpTool,
  ratchet: RatchetTool,
};
