/** 干支、五行、十神、神煞等传统文化基础数据表 */

export const TIAN_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
export const DI_ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;

export const GAN_WUXING = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'] as const;
export const GAN_YINYANG = [1, -1, 1, -1, 1, -1, 1, -1, 1, -1] as const;
export const ZHI_WUXING = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'] as const;
export const ZHI_YINYANG = [1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1] as const;

export const SHENG = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' } as const;
export const KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' } as const;
export const WUXING_COLOR: Record<string, string> = {
  木: '#3f7d58', 火: '#c1443a', 土: '#b08244', 金: '#8b8b94', 水: '#35668f',
};

/** 地支藏干（主气、中气、余气） */
export const ZHI_CANGGAN: Record<string, string[]> = {
  子: ['癸'], 丑: ['己', '癸', '辛'], 寅: ['甲', '丙', '戊'], 卯: ['乙'],
  辰: ['戊', '乙', '癸'], 巳: ['丙', '庚', '戊'], 午: ['丁', '己'], 未: ['己', '丁', '乙'],
  申: ['庚', '壬', '戊'], 酉: ['辛'], 戌: ['戊', '辛', '丁'], 亥: ['壬', '甲'],
};

/** 藏干权重（主气 / 中气 / 余气） */
export const CANGGAN_WEIGHT = [1.0, 0.6, 0.35];

/** 六十甲子纳音，按序号 / 2 取 */
export const NAYIN = [
  '海中金', '炉中火', '大林木', '路旁土', '剑锋金',
  '山头火', '涧下水', '城头土', '白蜡金', '杨柳木',
  '泉中水', '屋上土', '霹雳火', '松柏木', '长流水',
  '沙中金', '山下火', '平地木', '壁上土', '金箔金',
  '覆灯火', '天河水', '大驿土', '钗钏金', '桑柘木',
  '大溪水', '沙中土', '天上火', '石榴木', '大海水',
] as const;

export type WuXing = keyof typeof SHENG;

/** 计算天干相对日主的十神 */
export function getShiShen(dayGan: string, targetGan: string): string {
  const dayIdx = TIAN_GAN.indexOf(dayGan as typeof TIAN_GAN[number]);
  const targetIdx = TIAN_GAN.indexOf(targetGan as typeof TIAN_GAN[number]);
  if (dayIdx < 0 || targetIdx < 0) return '';
  const dayWx = GAN_WUXING[dayIdx];
  const targetWx = GAN_WUXING[targetIdx];
  const sameYY = GAN_YINYANG[dayIdx] === GAN_YINYANG[targetIdx];
  if (dayWx === targetWx) return sameYY ? '比肩' : '劫财';
  if (SHENG[dayWx] === targetWx) return sameYY ? '食神' : '伤官';
  if (KE[dayWx] === targetWx) return sameYY ? '偏财' : '正财';
  if (KE[targetWx] === dayWx) return sameYY ? '七杀' : '正官';
  if (SHENG[targetWx] === dayWx) return sameYY ? '偏印' : '正印';
  return '';
}

/** 十二长生：阳干顺行、阴干逆行 */
const CHANGSHENG = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'];
const CHANGSHENG_START: Record<string, number> = {
  甲: 11, 乙: 7, 丙: 2, 丁: 9, 戊: 2, 己: 9, 庚: 5, 辛: 0, 壬: 8, 癸: 3,
};
export function getChangSheng(gan: string, zhi: string): string {
  const start = CHANGSHENG_START[gan];
  const zhiIdx = DI_ZHI.indexOf(zhi as typeof DI_ZHI[number]);
  if (start === undefined || zhiIdx < 0) return '';
  const ganIdx = TIAN_GAN.indexOf(gan as typeof TIAN_GAN[number]);
  const step = GAN_YINYANG[ganIdx] === 1 ? 1 : -1;
  return CHANGSHENG[((zhiIdx - start) * step % 12 + 12) % 12];
}

/** 神煞查法：返回命中出现的神煞及对应地支 */
export interface ShenShaItem { name: string; zhi: string; desc: string; category: '吉' | '凶' | '中' }

const TIANYI: Record<string, string[]> = {
  甲: ['丑', '未'], 戊: ['丑', '未'], 庚: ['丑', '未'],
  乙: ['子', '申'], 己: ['子', '申'],
  丙: ['亥', '酉'], 丁: ['亥', '酉'],
  壬: ['卯', '巳'], 癸: ['卯', '巳'],
  辛: ['寅', '午'],
};
const WENCHANG: Record<string, string> = {
  甲: '巳', 乙: '午', 丙: '申', 丁: '酉', 戊: '申', 己: '酉',
  庚: '亥', 辛: '子', 壬: '寅', 癸: '卯',
};
const LU: Record<string, string> = {
  甲: '寅', 乙: '卯', 丙: '巳', 丁: '午', 戊: '巳', 己: '午',
  庚: '申', 辛: '酉', 壬: '亥', 癸: '子',
};
const YANGREN: Record<string, string> = {
  甲: '卯', 乙: '寅', 丙: '午', 丁: '巳', 戊: '午', 己: '巳',
  庚: '酉', 辛: '申', 壬: '子', 癸: '亥',
};
const TRIPLE = (zhi: string) => {
  if (['申', '子', '辰'].includes(zhi)) return { taohua: '酉', yima: '寅', huagai: '辰', jiangxing: '子' };
  if (['寅', '午', '戌'].includes(zhi)) return { taohua: '卯', yima: '申', huagai: '戌', jiangxing: '午' };
  if (['巳', '酉', '丑'].includes(zhi)) return { taohua: '午', yima: '亥', huagai: '丑', jiangxing: '酉' };
  return { taohua: '子', yima: '巳', huagai: '未', jiangxing: '卯' };
};

export function getShenSha(gan: string, yueZhi: string, zhiList: string[]): ShenShaItem[] {
  const result: ShenShaItem[] = [];
  const push = (name: string, targets: string | string[], desc: string, category: '吉' | '凶' | '中') => {
    const arr = Array.isArray(targets) ? targets : [targets];
    for (const zhi of zhiList) {
      if (arr.includes(zhi)) result.push({ name, zhi, desc, category });
    }
  };
  push('天乙贵人', TIANYI[gan] || [], '逢凶化吉、贵人扶助，为诸神煞中最吉者', '吉');
  push('文昌贵人', WENCHANG[gan] || '', '利读书、考试、文才与创作', '吉');
  push('禄神', LU[gan] || '', '衣食丰足、事业有根基，主俸禄财源', '吉');
  push('羊刃', YANGREN[gan] || '', '刚烈果决、魄力强，过旺则易冲动争斗', '凶');
  const t = TRIPLE(yueZhi);
  push('桃花(咸池)', t.taohua, '主魅力、人缘与情感际遇', '中');
  push('驿马', t.yima, '主迁移、出行、变动与外乡发展', '中');
  push('华盖', t.huagai, '主聪慧孤高，宜学术、艺术、玄学', '中');
  push('将星', t.jiangxing, '主统率力与组织才能，能担重任', '吉');
  return result;
}

/** 十神简释 */
export const SHISHEN_DESC: Record<string, string> = {
  比肩: '同辈助力、自立自强，过重则竞争分财',
  劫财: '敢作敢为、社交力强，过重则易破财争利',
  食神: '温和才艺、口福与福气，主才思流露',
  伤官: '聪慧锐利、表达出众，过旺则傲气招非',
  正财: '稳健收入、务实经营，重情守分',
  偏财: '机变生财、人脉广阔，宜机遇与投资',
  正官: '规矩责任、名声地位，主约束与晋升',
  七杀: '魄力决断、抗压担当，得制则成威权',
  正印: '学识庇荫、仁厚包容，主长辈贵人',
  偏印: '独特思维、专精冷门，主悟性与钻研',
};
