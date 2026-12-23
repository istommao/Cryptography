import React from 'react';
import { DhFigure, DhTool } from './dh';
import {
  RsaHowFigure,
  RsaKeyFigure,
  RsaOaepFigure,
  RsaSignFigure,
  RsaToyTool,
  RsaPssTool,
} from './rsa';
import { CurveAddFigure, CurveToyTool, EcdsaFigure, EcdsaTool, Secp256k1SignTool } from './ecc';
import {
  X25519KeyFigure,
  EcdhFigure,
  Secp256k1Figure,
  Ed25519KeyFigure,
  Ed25519SignFigure,
  EdToXFigure,
} from './curves';

// 本板块的图解与在线工具登记表（密钥交换 / RSA / 椭圆曲线与签名）：
//   Markdown 中用 <Fig name="pubkey/键名"></Fig> 与 <Tool name="pubkey/键名"></Tool> 引用
export const figures: Record<string, React.ComponentType<any>> = {
  dh: DhFigure,
  'rsa-how': RsaHowFigure,
  'rsa-key': RsaKeyFigure,
  'rsa-oaep': RsaOaepFigure,
  'rsa-sign': RsaSignFigure,
  'curve-add': CurveAddFigure,
  ecdsa: EcdsaFigure,
  'x25519-key': X25519KeyFigure,
  ecdh: EcdhFigure,
  secp256k1: Secp256k1Figure,
  'ed25519-key': Ed25519KeyFigure,
  'ed25519-sign': Ed25519SignFigure,
  'ed-to-x': EdToXFigure,
};

export const tools: Record<string, React.ComponentType<any>> = {
  dh: DhTool,
  'rsa-toy': RsaToyTool,
  'rsa-pss': RsaPssTool,
  'curve-toy': CurveToyTool,
  ecdsa: EcdsaTool,
  'secp256k1-sign': Secp256k1SignTool,
};
