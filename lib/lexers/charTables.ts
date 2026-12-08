const VLQ_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';

// VLQ compressed "needs quote in prefix" state for all chars up to 0xffff. Above that Excel does not trigger escaping.
const ESC_STATE = 'xe11a7q411qx61212211211c1Njhyfh3d8246313111k1yj1Ag1Asdx6217x79h1n13111211br53xc11xlaa4z61xbfxs2z5ox' +
  '19241E6xp2i253c2a12851318222m1711342922248142152l7126422m1712121221154223b4117fc319131m1712152a131321f24ah318222m1712' +
  '152832238242134cg216331432111232333c4533142161ede318131n1a153813147212624a873218131n1a153813147271124a12f218131n1g372' +
  '31491824g46221i3o19112731461118i2dxq4g1ax72112211216417131111221d132511162a22x24fx74a1x44k16481x41f21xgxb17345b6e3132' +
  '734dc1hx6axb113yq5y45yi6y9142711142x9142x1142711142f1xp142y3ek3ggylcPc289r5yb33fd14eieied13fyk31323a6ah41a6yo8xbyltxj' +
  'u25bxa6qxmnDexfh7xnud2ygx4x93ax4A2C0y0Em262x626281111111v2xl1f1e261j23191h2451323c12115181x58292e35bgx0ksxr1455414xm7' +
  'z4cDiex92yh1uz5x7pblFmayo8k5ypAf4142s1x31114311727ev3o1ey1E0U0xf1xf1g1d2z5o12x6axm91gn9717171717171717yg1ygq1ypcD0gg2' +
  'm5j1c121ym271yv5x93yu1x8xoxd3x4dxb3yd4xf1zn4z32v1CK0y0RQd3i2g1c1311xpEd3ga2kx02dgpzv92z722ze713141ntxkexiymsanBpx9n31' +
  '8JkGZ4ysENe2xr5zax67c55q151112121zcx1Hbiy02xm8xcx44c21i4a141e14451A721a14c411t111q6yu362626233537a7';
// The same for the first char of a sheet name. Chars that ESC_STATE disallows may read as allowed here.
const ESC_STATE_0 = 'xeQb27511311226411259izg42e2Ds8E7xvyf2xax321z5f272a32g111utypbGg3xo11i17afg4xn11g956e2jxntdcf4xn1' +
  '1imvxn11uabh1xri7xexpqevxpx08vxpx26k83y5xnxu1gxhxg129bkx5xvxhn8zgxcj1g64UfnU01Fjx3414y0A91E6h7xoxJt113b3d3d5bjo8kxd4a' +
  '114bgz2211111b122532111111141b2p641xqxo111xb11232213111314124211116115442a13151d2242222i222d131b1p1yi1Gdymqqmyc4x5cf2' +
  'g1782224222432124g491l22142c111x1111t213141211xIgDt3FfChE2111r1975263yo2DlgAa7261x6x0x36yq1916131922231a141d2213151x3' +
  '4153y327121125x0YAgzgHv1Anbz63QBuBnMu1a1TmgCfbCum2';

// build a map of characters to allow-bitmasks, indexed by char code
export const ALLOWED = new Uint8Array(0x10000);
export const OK_NAME_0 = 0b0000001;
export const OK_FUNC_0 = 0b0000010;
export const OK_CNTX_0 = 0b0000100;
export const OK_NAME_N = 0b0001000;
export const OK_FUNC_N = 0b0010000;
export const OK_CNTX_N = 0b0100000;
const OK_PREFIX = 0b1000000;
const OK_PREFIX_0 = 0b10000000;
export const OK_0 = OK_NAME_0 | OK_FUNC_0 | OK_CNTX_0;
export const OK_N = OK_NAME_N | OK_FUNC_N | OK_CNTX_N;
const OK_HIGHCHAR = OK_NAME_0 | OK_NAME_N | OK_CNTX_0 | OK_CNTX_N;
ALLOWED.fill(OK_HIGHCHAR, 180);
for (let c = 0; c < 180; c++) {
  const char = String.fromCharCode(c);
  const n0 = /^[a-zA-Z_\\\u00a1-\uffff]$/.test(char);
  const f0 = /^[a-zA-Z_]$/.test(char);
  const nN = /^[a-zA-Z0-9_.\\?\u00a1-\uffff]$/.test(char);
  const fN = /^[a-zA-Z0-9_.]$/.test(char);
  const cX = /^[a-zA-Z0-9_.¡¤§¨ª\u00ad¯-\uffff]$/.test(char);
  const cN = cX;
  ALLOWED[c] = (
    (n0 ? OK_NAME_0 : 0) |
    (nN ? OK_NAME_N : 0) |
    (f0 ? OK_FUNC_0 : 0) |
    (fN ? OK_FUNC_N : 0) |
    (cX ? OK_CNTX_0 : 0) |
    (cN ? OK_CNTX_N : 0)
  );
}

// Reads alternating run lengths of disallowed and allowed state, starting
// with disallowed, and sets the bit in ALLOWED for every allowed character.
function readStates (states: string, bit: number) {
  let allowed = false;
  let pos = 0;
  let n = 0;
  for (const c of states) {
    const v = VLQ_ALPHABET.indexOf(c);
    n = (n << 5) | (v & 31);
    if (v < 32) {
      if (allowed) {
        for (let i = pos; i < pos + n; i++) {
          ALLOWED[i] |= bit;
        }
      }
      pos += n;
      allowed = !allowed;
      n = 0;
    }
  }
}
readStates(ESC_STATE, OK_PREFIX);
readStates(ESC_STATE_0, OK_PREFIX_0);

export function charNeedsEscape (s: number, sheetStart = false): boolean {
  if (s > 0xffff) return false;
  return !(ALLOWED[s] & OK_PREFIX) || (sheetStart && !(ALLOWED[s] & OK_PREFIX_0));
}

export function isIdentityChar (s: number) {
  return (ALLOWED[s] & OK_0);
}

export function isOkayNameChar (s: number, nth = 1) {
  const a = ALLOWED[s];
  return nth ? (a & OK_NAME_N) : (a & OK_NAME_0);
}

export function isOkayContextChar (s: number, nth = 1) {
  const a = ALLOWED[s];
  return nth ? (a & OK_CNTX_N) : (a & OK_CNTX_N);
}
