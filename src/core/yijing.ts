import rawHexagrams from '../data/64gua.json';

export interface Trigram {
  id: string;      // 自下而上三爻，1阳 0阴
  name: string;
  xiang: string;
  nature: string;
  wuxing: '木' | '火' | '土' | '金' | '水';
  xiantian: number;
  yin: boolean;
}

export const TRIGRAMS: Record<string, Trigram> = {
  '111': { id: '111', name: '乾', xiang: '天', nature: '健', wuxing: '金', xiantian: 1, yin: false },
  '110': { id: '110', name: '兑', xiang: '泽', nature: '悦', wuxing: '金', xiantian: 2, yin: true },
  '101': { id: '101', name: '离', xiang: '火', nature: '丽', wuxing: '火', xiantian: 3, yin: true },
  '100': { id: '100', name: '震', xiang: '雷', nature: '动', wuxing: '木', xiantian: 4, yin: true },
  '011': { id: '011', name: '巽', xiang: '风', nature: '入', wuxing: '木', xiantian: 5, yin: true },
  '010': { id: '010', name: '坎', xiang: '水', nature: '陷', wuxing: '水', xiantian: 6, yin: true },
  '001': { id: '001', name: '艮', xiang: '山', nature: '止', wuxing: '土', xiantian: 7, yin: true },
  '000': { id: '000', name: '坤', xiang: '地', nature: '顺', wuxing: '土', xiantian: 8, yin: false },
};

export const TRIGRAM_LIST = Object.values(TRIGRAMS).sort((a, b) => a.xiantian - b.xiantian);

export interface Hexagram {
  order: number;
  id: string;
  bits: string;
  name: string;
  fullName: string;
  symbol: string;
  guaCi: string;
  tuanCi: string;
  daXiang: string;
  yaoCi: string[];
  xiaoXiang: string[];
  upper: Trigram;
  lower: Trigram;
}

const RAW = rawHexagrams as Array<{
  id: string; name: string; gua_ci: string; tuan_ci: string;
  da_xiang: string; yao_ci: string[]; xiao_xiang: string[]; symbol: string;
}>;

const BY_ID = new Map<string, Hexagram>();
RAW.forEach((item, idx) => {
  const upper = TRIGRAMS[item.id.slice(3, 6)];
  const lower = TRIGRAMS[item.id.slice(0, 3)];
  BY_ID.set(item.id, {
    order: idx + 1,
    id: item.id,
    bits: item.id,
    name: item.name,
    fullName: `${upper.xiang}${lower.xiang}${item.name}`,
    symbol: item.symbol,
    guaCi: item.gua_ci,
    tuanCi: item.tuan_ci,
    daXiang: item.da_xiang,
    yaoCi: item.yao_ci,
    xiaoXiang: item.xiao_xiang,
    upper,
    lower,
  });
});

export const ALL_HEXAGRAMS = Array.from(BY_ID.values());

/** bits: 自初爻至上爻的 6 位二进制字符串，1 为阳爻 */
export function getHexagram(bits: string): Hexagram {
  return BY_ID.get(bits.padStart(6, '0').slice(-6)) || BY_ID.get('111111')!;
}

export function getHexagramByTrigram(upperId: string, lowerId: string): Hexagram {
  return getHexagram(lowerId + upperId);
}

/** 互卦：本卦 2/3/4 爻为下互，3/4/5 爻为上互 */
export function getMutual(bits: string): Hexagram {
  const lower = bits.slice(1, 4);
  const upper = bits.slice(2, 5);
  return getHexagram(lower + upper);
}

/** 变卦：动爻阴阳翻转 */
export function getChanged(bits: string, movingYao: number): Hexagram {
  const arr = bits.split('');
  const i = movingYao - 1;
  if (i >= 0 && i < 6) arr[i] = arr[i] === '1' ? '0' : '1';
  return getHexagram(arr.join(''));
}

/** 错卦：六爻全部翻转 */
export function getOpposite(bits: string): Hexagram {
  return getHexagram(bits.split('').map((b) => (b === '1' ? '0' : '1')).join(''));
}

/** 综卦：六爻上下倒置 */
export function getReversed(bits: string): Hexagram {
  return getHexagram(bits.split('').reverse().join(''));
}

const SHENG: Record<string, string> = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
const KE: Record<string, string> = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };

export interface TiYongRelation {
  label: string;
  fortune: '吉' | '平' | '凶';
  desc: string;
}

/** 体用生克：动爻所在之卦为用，静卦为体 */
export function getTiYong(tiWx: string, yongWx: string): TiYongRelation {
  if (tiWx === yongWx) {
    return { label: '比和', fortune: '吉', desc: '体用同气，心意相合，诸事顺遂而少阻碍，宜稳步推进。' };
  }
  if (SHENG[yongWx] === tiWx) {
    return { label: '用生体', fortune: '吉', desc: '外界助我，主得贵人扶持、财利自来，谋事易成。' };
  }
  if (KE[tiWx] === yongWx) {
    return { label: '体克用', fortune: '吉', desc: '我势能制事，主可驾驭局面，虽费心力而终能如愿。' };
  }
  if (SHENG[tiWx] === yongWx) {
    return { label: '体生用', fortune: '平', desc: '我生助外物，主付出较多、耗神费财，宜量力而行。' };
  }
  return { label: '用克体', fortune: '凶', desc: '外力压制于我，主阻碍重重、事多掣肘，宜守静避锋、缓图后计。' };
}

export const YAO_NAMES = ['初', '二', '三', '四', '五', '上'];
