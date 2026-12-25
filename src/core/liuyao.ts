import { Solar } from 'lunar-javascript';
import { getHexagram, YAO_NAMES, type Hexagram } from './yijing';
import type { LiuQin } from './question';

export type WuXing = '木' | '火' | '土' | '金' | '水';

export const WUXING_SHENG: Record<WuXing, WuXing> = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
export const WUXING_KE: Record<WuXing, WuXing> = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
export const ZHI_WUXING: Record<string, WuXing> = {
  子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火',
  午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水',
};
const ZHI_LIST = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const CHONG: Record<string, string> = {
  子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅',
  卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳',
};
const HE: Record<string, string> = {
  子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯',
  辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午',
};

/** 京房纳支：自初爻至上爻，下卦取前三位、上卦取后三位 */
const NA_ZHI: Record<string, string[]> = {
  '111': ['子', '寅', '辰', '午', '申', '戌'], // 乾
  '100': ['子', '寅', '辰', '午', '申', '戌'], // 震
  '010': ['寅', '辰', '午', '申', '戌', '子'], // 坎
  '001': ['辰', '午', '申', '戌', '子', '寅'], // 艮
  '000': ['未', '巳', '卯', '丑', '亥', '酉'], // 坤
  '110': ['巳', '卯', '丑', '亥', '酉', '未'], // 兑
  '101': ['卯', '丑', '亥', '酉', '未', '巳'], // 离
  '011': ['丑', '亥', '酉', '未', '巳', '卯'], // 巽
};

/** 八宫卦序：[卦名, bits, 世爻(1-6), 宫位说明] */
export const BA_GONG: Record<string, Array<[string, string, number, string]>> = {
  乾: [
    ['乾为天', '111111', 6, '本宫'], ['天风姤', '011111', 1, '一世'], ['天山遁', '001111', 2, '二世'],
    ['天地否', '000111', 3, '三世'], ['风地观', '000011', 4, '四世'], ['山地剥', '000001', 5, '五世'],
    ['火地晋', '000101', 4, '游魂'], ['火天大有', '111101', 3, '归魂'],
  ],
  坤: [
    ['坤为地', '000000', 6, '本宫'], ['地雷复', '100000', 1, '一世'], ['地泽临', '110000', 2, '二世'],
    ['地天泰', '111000', 3, '三世'], ['雷天大壮', '111100', 4, '四世'], ['泽天夬', '111110', 5, '五世'],
    ['水天需', '111010', 4, '游魂'], ['水地比', '000010', 3, '归魂'],
  ],
  震: [
    ['震为雷', '100100', 6, '本宫'], ['雷地豫', '000100', 1, '一世'], ['雷水解', '010100', 2, '二世'],
    ['雷风恒', '011100', 3, '三世'], ['地风升', '011000', 4, '四世'], ['水风井', '011010', 5, '五世'],
    ['泽风大过', '011110', 4, '游魂'], ['泽雷随', '100110', 3, '归魂'],
  ],
  巽: [
    ['巽为风', '011011', 6, '本宫'], ['风天小畜', '111011', 1, '一世'], ['风火家人', '101011', 2, '二世'],
    ['风雷益', '100011', 3, '三世'], ['天雷无妄', '100111', 4, '四世'], ['火雷噬嗑', '100101', 5, '五世'],
    ['山雷颐', '100001', 4, '游魂'], ['山风蛊', '011001', 3, '归魂'],
  ],
  坎: [
    ['坎为水', '010010', 6, '本宫'], ['水泽节', '110010', 1, '一世'], ['水雷屯', '100010', 2, '二世'],
    ['水火既济', '101010', 3, '三世'], ['泽火革', '101110', 4, '四世'], ['雷火丰', '101100', 5, '五世'],
    ['地火明夷', '101000', 4, '游魂'], ['地水师', '010000', 3, '归魂'],
  ],
  离: [
    ['离为火', '101101', 6, '本宫'], ['火山旅', '001101', 1, '一世'], ['火风鼎', '011101', 2, '二世'],
    ['火水未济', '010101', 3, '三世'], ['山水蒙', '010001', 4, '四世'], ['风水涣', '010011', 5, '五世'],
    ['天水讼', '010111', 4, '游魂'], ['天火同人', '101111', 3, '归魂'],
  ],
  艮: [
    ['艮为山', '001001', 6, '本宫'], ['山火贲', '101001', 1, '一世'], ['山天大畜', '111001', 2, '二世'],
    ['山泽损', '110001', 3, '三世'], ['火泽睽', '110101', 4, '四世'], ['天泽履', '110111', 5, '五世'],
    ['风泽中孚', '110011', 4, '游魂'], ['风山渐', '001011', 3, '归魂'],
  ],
  兑: [
    ['兑为泽', '110110', 6, '本宫'], ['泽水困', '010110', 1, '一世'], ['泽地萃', '000110', 2, '二世'],
    ['泽山咸', '001110', 3, '三世'], ['水山蹇', '001010', 4, '四世'], ['地山谦', '001000', 5, '五世'],
    ['雷山小过', '001100', 4, '游魂'], ['雷泽归妹', '110100', 3, '归魂'],
  ],
};

const GONG_WUXING: Record<string, WuXing> = {
  乾: '金', 兑: '金', 坤: '土', 艮: '土', 震: '木', 巽: '木', 坎: '水', 离: '火',
};
const SHI_TO_YING: Record<number, number> = { 1: 4, 2: 5, 3: 6, 4: 1, 5: 2, 6: 3 };
const LIU_SHEN_TABLE: string[][] = [
  ['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武'],
  ['朱雀', '勾陈', '螣蛇', '白虎', '玄武', '青龙'],
  ['勾陈', '螣蛇', '白虎', '玄武', '青龙', '朱雀'],
  ['螣蛇', '白虎', '玄武', '青龙', '朱雀', '勾陈'],
  ['白虎', '玄武', '青龙', '朱雀', '勾陈', '螣蛇'],
  ['玄武', '青龙', '朱雀', '勾陈', '螣蛇', '白虎'],
];

const GONG_INDEX = new Map<string, { gong: string; shi: number; position: string }>();
Object.entries(BA_GONG).forEach(([gong, list]) => {
  list.forEach(([, bits, shi, position]) => GONG_INDEX.set(bits, { gong, shi, position }));
});

export function liuQinOf(gongWx: WuXing, zhiWx: WuXing): LiuQin {
  if (gongWx === zhiWx) return '兄弟';
  if (WUXING_SHENG[zhiWx] === gongWx) return '父母';
  if (WUXING_SHENG[gongWx] === zhiWx) return '子孙';
  if (WUXING_KE[gongWx] === zhiWx) return '妻财';
  return '官鬼';
}

export function relationOf(a: WuXing, b: WuXing): '生' | '克' | '比和' | '泄' {
  if (a === b) return '比和';
  if (WUXING_SHENG[a] === b) return '生';
  if (WUXING_KE[a] === b) return '克';
  if (WUXING_SHENG[b] === a) return '泄';
  return '克';
}

/** 月建旺衰（旺相休囚死） */
export function wangShuaiOf(zhiWx: WuXing, yueWx: WuXing): '旺' | '相' | '休' | '囚' | '死' {
  if (zhiWx === yueWx) return '旺';
  if (WUXING_SHENG[yueWx] === zhiWx) return '相';
  if (WUXING_SHENG[zhiWx] === yueWx) return '休';
  if (WUXING_KE[yueWx] === zhiWx) return '囚';
  return '死';
}

export interface LiuYaoLine {
  index: number;
  yang: boolean;
  naZhi: string;
  naZhiWx: WuXing;
  liuQin: LiuQin;
  liuShen: string;
  isShi: boolean;
  isYing: boolean;
  isMoving: boolean;
  changedZhi?: string;
  changedLiuQin?: LiuQin;
  changedYang?: boolean;
  yaoCi: string;
  xiaoXiang: string;
}

export interface LiuYaoChart {
  ben: Hexagram;
  bian: Hexagram;
  movingYaos: number[];
  gong: string;
  gongWx: WuXing;
  gongPosition: string;
  shi: number;
  ying: number;
  yueJian: string;
  yueJianWx: WuXing;
  riGan: string;
  riZhi: string;
  riZhiWx: WuXing;
  yuePo: string;
  xunKong: string[];
  lines: LiuYaoLine[];
  castTime: string;
}

/** 装卦：八宫、世应、纳支、六亲、六神、月建日辰、旬空月破（可逐项复核） */
export function buildLiuYaoChart(bits: string, movingYaos: number[], at: Date = new Date()): LiuYaoChart {
  const ben = getHexagram(bits);
  const gongInfo = GONG_INDEX.get(ben.bits) || { gong: '乾', shi: 6, position: '本宫' };
  const gongWx = GONG_WUXING[gongInfo.gong];
  const shi = gongInfo.shi;
  const ying = SHI_TO_YING[shi];

  const ec = Solar.fromDate(at).getLunar().getEightChar();
  const yueJian = ec.getMonthZhi();
  const yueJianWx = ZHI_WUXING[yueJian] || '木';
  const riGan = ec.getDayGan();
  const riZhi = ec.getDayZhi();
  const riZhiWx = ZHI_WUXING[riZhi] || '木';
  const yuePo = CHONG[yueJian];
  const xunKong = (ec.getDayXunKong() || '').split('').filter((c) => ZHI_LIST.includes(c));

  const ganIdx = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'].indexOf(riGan);
  const shenRow = LIU_SHEN_TABLE[Math.max(0, Math.floor(ganIdx / 2)) % 6];

  const lowerZhi = NA_ZHI[ben.lower.id].slice(0, 3);
  const upperZhi = NA_ZHI[ben.upper.id].slice(3, 6);
  const zhiList = [...lowerZhi, ...upperZhi];
  const movingSet = new Set(movingYaos);

  const lines: LiuYaoLine[] = zhiList.map((zhi, i) => {
    const idx = i + 1;
    const naZhiWx = ZHI_WUXING[zhi];
    const isMoving = movingSet.has(idx);
    const changedYang = isMoving ? ben.bits[i] !== '1' : undefined;
    const upperChangedId = ben.upper.id.split('').map((b, j) => (movingSet.has(j + 4) ? (b === '1' ? '0' : '1') : b)).join('');
    const lowerChangedId = ben.lower.id.split('').map((b, j) => (movingSet.has(j + 1) ? (b === '1' ? '0' : '1') : b)).join('');
    const changedZhi = isMoving ? (idx <= 3 ? NA_ZHI[lowerChangedId][i] : NA_ZHI[upperChangedId][i - 3]) : undefined;
    const changedWx = changedZhi ? ZHI_WUXING[changedZhi] : undefined;
    return {
      index: idx,
      yang: ben.bits[i] === '1',
      naZhi: zhi,
      naZhiWx,
      liuQin: liuQinOf(gongWx, naZhiWx),
      liuShen: shenRow[i],
      isShi: idx === shi,
      isYing: idx === ying,
      isMoving,
      changedZhi,
      changedLiuQin: changedWx ? liuQinOf(gongWx, changedWx) : undefined,
      changedYang,
      yaoCi: ben.yaoCi[i] || '',
      xiaoXiang: ben.xiaoXiang[i] || '',
    };
  });

  const bian = movingYaos.length
    ? getHexagram(ben.bits.split('').map((b, i) => (movingSet.has(i + 1) ? (b === '1' ? '0' : '1') : b)).join(''))
    : ben;
  return {
    ben, bian, movingYaos: [...movingSet].sort((a, b) => a - b),
    gong: gongInfo.gong, gongWx, gongPosition: gongInfo.position,
    shi, ying, yueJian, yueJianWx, riGan, riZhi, riZhiWx,
    yuePo, xunKong, lines,
    castTime: `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')} ${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`,
  };
}

export function lineLabel(i: number): string {
  return `${YAO_NAMES[i - 1]}爻`;
}

export function isKong(chart: LiuYaoChart, zhi: string): boolean {
  return chart.xunKong.includes(zhi);
}

export function isYuePo(chart: LiuYaoChart, zhi: string): boolean {
  return chart.yuePo === zhi;
}

export function relationBetween(a: string, b: string): '相冲' | '相合' | '同气' | '无直接冲合' {
  if (CHONG[a] === b) return '相冲';
  if (HE[a] === b) return '相合';
  if (a === b) return '同气';
  return '无直接冲合';
}

export { SHI_TO_YING, CHONG, HE };
