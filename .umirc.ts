import { defineConfig } from 'dumi';
import fs from 'fs';
import path from 'path';

// ───────────── Playground 侧边栏（按"从古到今"的学习顺序手工编排）─────────────
// 写的是 src/playground 下的 Markdown 路径（不带 .md）；文件不存在时自动跳过
const playgroundMenu: { title: string; children: string[] }[] = [
  { title: '开始', children: ['index'] },
  {
    title: '古典密码',
    children: [
      'classical/caesar',
      'classical/substitution',
      'classical/vigenere',
      'classical/transposition',
      'classical/enigma',
      'classical/otp',
    ],
  },
  { title: '编码与随机数', children: ['basics/encoding', 'basics/random'] },
  {
    title: '哈希函数',
    children: [
      'hash/overview',
      'hash/index',
      'hash/sha1',
      'hash/sha2',
      'hash/sha3',
      'hash/keccak',
      'hash/blake',
      'hash/ripemd',
    ],
  },
  { title: '消息认证码', children: ['mac/hmac'] },
  {
    title: '对称加密',
    children: [
      'symmetric/overview',
      'symmetric/des',
      'aes/how',
      'aes/index',
      'aes/encryption',
      'symmetric/modes',
      'symmetric/aead',
      'chacha20/index',
    ],
  },
  {
    title: '口令与密钥派生',
    children: ['kdf/password', 'pbkdf2', 'kdf/bcrypt', 'kdf/scrypt', 'kdf/argon2', 'hkdf'],
  },
  { title: '密钥交换', children: ['kex/dh', 'x25519/index', 'x25519/sharekey'] },
  { title: 'RSA', children: ['rsa/how', 'rsa/index', 'rsa/encryption', 'rsa/sign'] },
  {
    title: '椭圆曲线与签名',
    children: [
      'ecc/curve',
      'ecc/ecdsa',
      'secp/index',
      'ed25519/index',
      'ed25519/signature',
      'ed25519/sharekey',
    ],
  },
  { title: '国密算法', children: ['sm2', 'sm3', 'sm4'] },
  {
    title: '协议与应用',
    children: [
      'protocol/envelope',
      'x509',
      'protocol/tls',
      'protocol/jwt',
      'protocol/otp',
      'protocol/signal',
    ],
  },
  {
    title: '后量子密码',
    children: ['pqc/quantum', 'pqc/lattice', 'pqc/mlkem', 'pqc/mldsa', 'pqc/migration'],
  },
  {
    title: '前沿密码学',
    children: [
      'advanced/commitment',
      'advanced/merkle',
      'advanced/shamir',
      'advanced/zkp',
      'advanced/he',
      'advanced/mpc',
    ],
  },
];

const guideMenu = [
  { title: '指南', children: ['index', 'history', 'choose', 'pitfalls', 'glossary'] },
];

const toMenu = (dir: string, groups: { title: string; children: string[] }[]) =>
  groups
    .map((g) => ({
      title: g.title,
      children: g.children
        .map((c) => `${dir}/${c}.md`)
        .filter((c) => fs.existsSync(path.join(__dirname, 'src', c))),
    }))
    .filter((g) => g.children.length);

const playground = toMenu('playground', playgroundMenu);
const guide = toMenu('guide', guideMenu);

const navs = [
  null, // 保留约定式导航，仅追加
  { title: 'GitHub', path: 'https://github.com/istommao/Cryptography' },
];

export default defineConfig({
  title: 'cryptography',
  favicon: 'https://t.codingcat.top/static/imgs/logo.png',
  logo: 'https://t.codingcat.top/static/imgs/logo.png',
  outputPath: 'docs-dist',
  mode: 'site',
  // more config: https://d.umijs.org/config
  publicPath: process.env.NODE_ENV === 'production' ? '/' : '/',
  base: '/',
  locales: [
    ['en-US', 'English'],
    ['zh-CN', '中文'],
  ],
  analytics: {
    // 百度统计代码，配置后会启用
    baidu: 'bd4f0366bf16042bba6c02072ead174d',
  },
  exportStatic: {},
  // 线上托管（Netlify）会把路径统一转成小写：/zh-CN/... 变成 /zh-cn/...，
  // dumi 按大小写识别语言前缀，于是中文页的侧边栏和导航会失效。应用启动前先改回来。
  headScripts: [
    `(function(){var p=location.pathname;if(/^\\/zh-cn(\\/|$)/.test(p)){history.replaceState(null,'','/zh-CN'+p.slice(6)+location.search+location.hash)}})();`,
  ],
  // 站内算法库大量使用 BigInt（含 BigInt ** BigInt），不能再被降级成 Math.pow；
  // 目标浏览器与 BigInt 的最低支持版本对齐（node_modules 的编译目标见 package.json 的 browserslist）
  targets: { chrome: 67, firefox: 68, safari: 14, edge: 79, ios: 14 },
  // 保留 import() 语法，让各板块的图解/工具拆成独立的异步 chunk
  dynamicImportSyntax: {},
  navs: { 'en-US': navs, 'zh-CN': navs },
  menus: {
    '/playground': playground,
    '/zh-CN/playground': playground,
    '/guide': guide,
    '/zh-CN/guide': guide,
  },
});
