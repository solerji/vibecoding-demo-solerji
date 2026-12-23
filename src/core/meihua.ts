import {
  TRIGRAM_LIST, getHexagram, getHexagramByTrigram, getMutual, getChanged,
  getOpposite, getReversed, getTiYong, YAO_NAMES,
  type Hexagram, type Trigram, type TiYongRelation,
} from './yijing';

export type MeihuaMode = 'random' | 'number' | 'time';

export interface MeihuaResult {
  mode: MeihuaMode;
  numbers: number[];
  upperNum: number;
  lowerNum: number;
  movingYao: number;
  bits: string;
  upper: Trigram;
  lower: Trigram;
  ben: Hexagram;
  hu: Hexagram;
  bian: Hexagram;
  cuo: Hexagram;
  zong: Hexagram;
  ti: Hexagram['upper'];
  yong: Hexagram['upper'];
  relation: TiYongRelation;
  yaoCi: string;
  yaoXiang: string;
  lotLevel: string;
  timing: string;
  interpretation: string;
}

const ZHI_ORDER = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

function randInt(max: number): number {
  const buf = new Uint32Array(1);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(buf);
  else buf[0] = Math.floor(Math.random() * 1000000);
  return (buf[0] % max) + 1;
}

function mod8(n: number): number {
  const r = n % 8;
  return r === 0 ? 8 : r;
}
function mod6(n: number): number {
  const r = n % 6;
  return r === 0 ? 6 : r;
}

/** 先天卦数 1-8 转八卦 */
export function trigramByXiantian(n: number) {
  return TRIGRAM_LIST.find((t) => t.xiantian === mod8(n)) || TRIGRAM_LIST[0];
}

export function castMeihua(options: {
  mode: MeihuaMode;
  numbers?: number[];
  yearZhi?: string;
  lunarMonth?: number;
  lunarDay?: number;
  timeZhi?: string;
}): MeihuaResult {
  let upperNum: number;
  let lowerNum: number;
  let movingYao: number;
  let numbers: number[] = [];

  if (options.mode === 'random') {
    // 随机摇签：三签定上下卦与动爻
    upperNum = randInt(8);
    lowerNum = randInt(8);
    movingYao = randInt(6);
    numbers = [upperNum, lowerNum, movingYao];
  } else if (options.mode === 'number') {
    const nums = (options.numbers || []).filter((n) => Number.isFinite(n) && n > 0).map(Math.abs);
    if (nums.length < 2) throw new Error('请至少输入两个数字');
    const a = nums[0], b = nums[1], c = nums[2];
    numbers = nums.slice(0, 3);
    upperNum = mod8(c ? a + b : a);
    lowerNum = mod8(c ? b + c : b);
    movingYao = mod6(nums.reduce((s, n) => s + n, 0));
  } else {
    const y = ZHI_ORDER.indexOf(options.yearZhi || '午') + 1;
    const m = options.lunarMonth || new Date().getMonth() + 1;
    const d = options.lunarDay || new Date().getDate();
    const t = ZHI_ORDER.indexOf(options.timeZhi || '午') + 1;
    numbers = [y, m, d, t];
    upperNum = mod8(y + m + d);
    lowerNum = mod8(y + m + d + t);
    movingYao = mod6(y + m + d + t);
  }

  const upper = trigramByXiantian(upperNum);
  const lower = trigramByXiantian(lowerNum);
  const bits = lower.id + upper.id;
  const ben = getHexagramByTrigram(upper.id, lower.id);
  const hu = getMutual(bits);
  const bian = getChanged(bits, movingYao);
  const cuo = getOpposite(bits);
  const zong = getReversed(bits);

  // 动爻所在卦为用，另一个卦为体
  const isUpperMoving = movingYao >= 4;
  const ti = isUpperMoving ? lower : upper;
  const yong = isUpperMoving ? upper : lower;
  const relation = getTiYong(ti.wuxing, yong.wuxing);

  const yaoCi = ben.yaoCi[movingYao - 1] || '';
  const yaoXiang = ben.xiaoXiang[movingYao - 1] || '';
  const lotLevel = relation.fortune === '吉'
    ? (ben.order <= 12 || ['乾', '坤', '泰', '大有', '升', '鼎'].includes(ben.name) ? '上上签' : '上吉签')
    : relation.fortune === '平' ? '中平签' : '下下签';

  const timing = `动爻在${YAO_NAMES[movingYao - 1]}爻，应期约 ${movingYao} 日 / ${movingYao} 周 / ${movingYao} 月；` +
    `上卦${upper.name}数 ${upper.xiantian}、下卦${lower.name}数 ${lower.xiantian}，可参 ${upper.xiantian + lower.xiantian} 日或逢${ti.wuxing}旺之时。`;

  const interpretation = `本卦为「${ben.fullName}」，${ben.guaCi} 体卦${ti.name}(${ti.wuxing})，用卦${yong.name}(${yong.wuxing})，${relation.label}：${relation.desc}` +
    ` ${YAO_NAMES[movingYao - 1]}爻动：「${yaoCi}」${yaoXiang ? `（${yaoXiang}）` : ''} 变卦为「${bian.fullName}」，${bian.guaCi}` +
    ` 互卦「${hu.fullName}」示过程内情，${lotLevel}，${timing}`;

  return {
    mode: options.mode, numbers, upperNum, lowerNum, movingYao, bits, upper, lower,
    ben, hu, bian, cuo, zong, ti, yong, relation,
    yaoCi, yaoXiang, lotLevel, timing, interpretation,
  };
}

/** 六爻金钱卦：三枚铜钱摇六次，返回爻位（自下而上）与变爻数组 */
export interface CoinThrow {
  yao: number;
  coins: [number, number, number]; // 1字面 0背面
  value: number;
  text: string;
  isYang: boolean;
  isChanging: boolean;
}

export function castCoinHexagram(): {
  bits: string;
  movingYaos: number[];
  throws: CoinThrow[];
  ben: Hexagram;
  bian: Hexagram;
} {
  const throws: CoinThrow[] = [];
  const bitsArr: string[] = [];
  const movingYaos: number[] = [];
  for (let i = 1; i <= 6; i++) {
    const coins = [randInt(2) - 1, randInt(2) - 1, randInt(2) - 1] as [number, number, number];
    const value = coins.reduce((s, c) => s + c, 0); // 3=老阳,2=少阴,1=少阳,0=老阴
    let text = '';
    let isYang = false;
    let isChanging = false;
    if (value === 3) { text = '老阳 ○（变阴）'; isYang = true; isChanging = true; }
    else if (value === 2) { text = '少阴 --'; isYang = false; }
    else if (value === 1) { text = '少阳 —'; isYang = true; }
    else { text = '老阴 ×（变阳）'; isYang = false; isChanging = true; }
    bitsArr.push(isYang ? '1' : '0');
    if (isChanging) movingYaos.push(i);
    throws.push({ yao: i, coins, value, text, isYang, isChanging });
  }
  const bits = bitsArr.join('');
  let changedBits = bits;
  for (const m of movingYaos) {
    const arr = changedBits.split('');
    arr[m - 1] = arr[m - 1] === '1' ? '0' : '1';
    changedBits = arr.join('');
  }
  return { bits, movingYaos, throws, ben: getHexagram(bits), bian: getHexagram(changedBits) };
}
