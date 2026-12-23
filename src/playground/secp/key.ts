// Common.js and ECMAScript Modules (ESM)
import * as secp from '@noble/secp256k1';
// If you're using single file, use global variable instead: `window.nobleSecp256k1`

import * as utils from '../../utils/codec';

import { keccak_256 } from '@noble/hashes/sha3';

const hexToBytes = (hex: string) =>
  Uint8Array.from((hex.match(/.{1,2}/g) || []).map((b) => parseInt(b, 16)));

// 以太坊地址 = Keccak-256(未压缩公钥去掉 04 前缀后的 64 字节) 的后 20 字节
const GetAddressFromPubkey = async (pubkey: string) => {
  const bytes = hexToBytes(pubkey);
  const xy = bytes.length === 65 ? bytes.slice(1) : bytes;
  const result = utils.ByteArrayToHexString(keccak_256(xy));

  var slicedHash = '0x' + result.slice(-40);

  return slicedHash;
};

const GenerateSecp256k1KeyPair = async (export_type: string) => {
  const privKey = secp.utils.randomPrivateKey();
  const pubKey = secp.getPublicKey(privKey);

  let PrivateKey = utils.ByteArrayToHexString(privKey);
  let PublicKey = utils.ByteArrayToHexString(pubKey);

  return {
    PrivateKey,
    PublicKey,
  };
};

export { GetAddressFromPubkey, GenerateSecp256k1KeyPair };
