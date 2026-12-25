import { Solar, Lunar } from 'lunar-javascript';
import { formatDateTime, parseDateTime } from './datetime';
import {
  TIAN_GAN, DI_ZHI, GAN_WUXING, GAN_YINYANG, ZHI_WUXING, ZHI_CANGGAN,
  CANGGAN_WEIGHT, NAYIN, SHENG, KE, getShiShen, getChangSheng, getShenSha,
  type ShenShaItem, type WuXing,
} from '../data/bazi';

export interface BaziInput {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute?: number;
  gender: 'male' | 'female';
  calendar?: 'solar' | 'lunar';
  leapMonth?: boolean;
}

export interface Pillar {
  label: string;
  gan: string;
  zhi: string;
  ganWuXing: WuXing;
  zhiWuXing: WuXing;
  ganShiShen: string;
  zhiShiShen: string[];
  canggan: string[];
  naYin: string;
  changSheng: string;
  xunKong: string;
}

export interface DaYunItem {
  startAge: number;
  endAge: number;
  startYear: number;
  ganZhi: string;
  shiShen: string;
}

export interface BaziResult {
  solarText: string;
  lunarText: string;
  shengXiao: string;
  pillars: Pillar[];
  dayMaster: string;
  dayMasterWuXing: WuXing;
  wuxingScore: Record<WuXing, number>;
  wuxingPercent: Record<WuXing, number>;
  strength: '身强' | '身弱' | '中和';
  strengthScore: number;
  favorable: WuXing[];
  unfavorable: WuXing[];
  tiaohou: string;
  shenSha: ShenShaItem[];
  daYun: DaYunItem[];
  liuNian: { year: number; ganZhi: string; shiShen: string }[];
  startYun: string;
  huangli: { yi: string[]; ji: string[]; chong: string; sha: string; jieqi: string };
  summary: string;
}

const WUXING_KEYS: WuXing[] = ['木', '火', '土', '金', '水'];

function ganzhiIndex(gan: string, zhi: string): number {
  const gi = TIAN_GAN.indexOf(gan as typeof TIAN_GAN[number]);
  const zi = DI_ZHI.indexOf(zhi as typeof DI_ZHI[number]);
  if (gi < 0 || zi < 0) return 0;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === gi && i % 12 === zi) return i;
  }
  return 0;
}

export function yearGanZhi(year: number): string {
  const idx = ((year - 4) % 60 + 60) % 60;
  return TIAN_GAN[idx % 10] + DI_ZHI[idx % 12];
}

function buildPillar(label: string, ganZhi: string, dayGan: string, naYin: string, xunKong: string): Pillar {
  const gan = ganZhi[0] || '?';
  const zhi = ganZhi[1] || '?';
  const canggan = ZHI_CANGGAN[zhi] || [];
  return {
    label,
    gan,
    zhi,
    ganWuXing: GAN_WUXING[TIAN_GAN.indexOf(gan as typeof TIAN_GAN[number])] || '土',
    zhiWuXing: ZHI_WUXING[DI_ZHI.indexOf(zhi as typeof DI_ZHI[number])] || '土',
    ganShiShen: getShiShen(dayGan, gan),
    zhiShiShen: canggan.map((g) => getShiShen(dayGan, g)),
    canggan,
    naYin,
    changSheng: getChangSheng(dayGan, zhi),
    xunKong,
  };
}

export function calculateBazi(input: BaziInput): BaziResult {
  const calendar = input.calendar || 'solar';
  const checked = parseDateTime(formatDateTime({
    year: input.year, month: input.month, day: input.day,
    hour: input.hour, minute: input.minute ?? 0,
  }), { calendar, leapMonth: calendar === 'lunar' ? !!input.leapMonth : undefined });
  if (!checked.ok) throw new Error(checked.error);
  const { year, month, day, hour, minute, leapMonth } = checked.value;
  const solar = calendar === 'lunar'
    ? Lunar.fromYmdHms(year, leapMonth ? -month : month, day, hour, minute, 0).getSolar()
    : Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();

  const pillars = [
    buildPillar('年柱', ec.getYear(), ec.getDayGan(), ec.getYearNaYin(), ec.getYearXunKong()),
    buildPillar('月柱', ec.getMonth(), ec.getDayGan(), ec.getMonthNaYin(), ec.getMonthXunKong()),
    buildPillar('日柱', ec.getDay(), ec.getDayGan(), ec.getDayNaYin(), ec.getDayXunKong()),
    buildPillar('时柱', ec.getTime(), ec.getDayGan(), ec.getTimeNaYin(), ec.getTimeXunKong()),
  ];

  const dayGan = ec.getDayGan();
  const dayGanIdx = TIAN_GAN.indexOf(dayGan as typeof TIAN_GAN[number]);
  const dayMasterWuXing = GAN_WUXING[dayGanIdx];
  const dayYang = GAN_YINYANG[dayGanIdx] === 1;

  // 五行计分：天干各 1 分；地支按藏干主/中/余气加权，主气另计本气 0.5
  const score: Record<WuXing, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  for (const p of pillars) {
    score[GAN_WUXING[TIAN_GAN.indexOf(p.gan as typeof TIAN_GAN[number])]] += 1;
    score[ZHI_WUXING[DI_ZHI.indexOf(p.zhi as typeof DI_ZHI[number])]] += 0.5;
    p.canggan.forEach((g, i) => {
      score[GAN_WUXING[TIAN_GAN.indexOf(g as typeof TIAN_GAN[number])]] += CANGGAN_WEIGHT[i] ?? 0.2;
    });
  }
  const total = WUXING_KEYS.reduce((sum, k) => sum + score[k], 0) || 1;
  const percent = { ...score } as Record<WuXing, number>;
  WUXING_KEYS.forEach((k) => { percent[k] = Math.round((score[k] / total) * 1000) / 10; });

  // 同党 = 比劫 + 印；得令加权
  const friendWx = [dayMasterWuXing, WUXING_KEYS.find((k) => SHENG[k] === dayMasterWuXing)!];
  const friendScore = friendWx.reduce((s, k) => s + score[k], 0);
  const otherScore = total - friendScore;
  const monthBenQi = ZHI_WUXING[DI_ZHI.indexOf(pillars[1].zhi as typeof DI_ZHI[number])];
  const deLing = friendWx.includes(monthBenQi);
  const strengthScore = Math.round(((friendScore + (deLing ? 2.5 : 0)) / (otherScore + 2.5)) * 100);
  const strength: BaziResult['strength'] = strengthScore >= 108 ? '身强' : strengthScore <= 88 ? '身弱' : '中和';

  const favorable: WuXing[] = [];
  const unfavorable: WuXing[] = [];
  if (strength === '身强') {
    favorable.push(...WUXING_KEYS.filter((k) => !friendWx.includes(k)));
    unfavorable.push(...friendWx);
  } else if (strength === '身弱') {
    favorable.push(...friendWx);
    unfavorable.push(...WUXING_KEYS.filter((k) => !friendWx.includes(k)));
  } else {
    favorable.push(...WUXING_KEYS.filter((k) => score[k] < total / 5));
    unfavorable.push(...WUXING_KEYS.filter((k) => score[k] > total / 5));
  }

  const monthZhi = pillars[1].zhi;
  let tiaohou = '四时气候平和，五行以流通为贵。';
  if (['亥', '子', '丑'].includes(monthZhi)) tiaohou = '生于冬月，气候寒凉，调候多喜火暖局，兼看水势是否过旺。';
  else if (['巳', '午', '未'].includes(monthZhi)) tiaohou = '生于夏月，炎燥气盛，调候多喜水润泽，金水相生为佳。';
  else if (['寅', '卯', '辰'].includes(monthZhi)) tiaohou = '生于春月，木气渐旺，宜留意金土制化，使木不成林。';
  else tiaohou = '生于秋月，金气肃杀，宜火制金、水泄秀，取中和之道。';

  const shenSha = getShenSha(dayGan, monthZhi, pillars.map((p) => p.zhi));
  const yun = ec.getYun(input.gender === 'male' ? 1 : 0, 1);
  const rawDaYun = yun.getDaYun();
  const daYun: DaYunItem[] = rawDaYun.slice(1, 9).map((d) => {
    const gz = d.getGanZhi();
    return {
      startAge: d.getStartAge(),
      endAge: d.getEndAge(),
      startYear: d.getStartYear(),
      ganZhi: gz,
      shiShen: getShiShen(dayGan, gz[0]),
    };
  });
  const startYun = `出生后 ${yun.getStartYear()} 年 ${yun.getStartMonth()} 个月起运，${yun.isForward() ? '顺行' : '逆行'}大运`;

  const nowYear = new Date().getFullYear();
  const liuNian = Array.from({ length: 6 }, (_, i) => {
    const y = nowYear + i;
    const gz = yearGanZhi(y);
    return { year: y, ganZhi: gz, shiShen: getShiShen(dayGan, gz[0]) };
  });

  const summary = `日主${dayGan}${dayMasterWuXing}${dayYang ? '阳' : '阴'}，生于${monthZhi}月${deLing ? '得令' : '失令'}，` +
    `全局${strength}（扶抑比 ${strengthScore}%）。${strength === '身强' ? '宜以克、泄、耗为用，' : strength === '身弱' ? '宜以生、扶为用，' : '宜取五行流通平衡，'}` +
    `喜${favorable.join('、') || '平和'}，忌${unfavorable.join('、') || '偏颇'}。${tiaohou}`;

  return {
    solarText: solar.toYmdHms().slice(0, 16),
    lunarText: `${lunar.getYearInChinese()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}${lunar.getTimeZhi()}时`,
    shengXiao: lunar.getYearShengXiao(),
    pillars,
    dayMaster: dayGan,
    dayMasterWuXing,
    wuxingScore: score,
    wuxingPercent: percent,
    strength,
    strengthScore,
    favorable,
    unfavorable,
    tiaohou,
    shenSha,
    daYun,
    liuNian,
    startYun,
    huangli: {
      yi: lunar.getDayYi().slice(0, 10),
      ji: lunar.getDayJi().slice(0, 10),
      chong: lunar.getDayChongDesc(),
      sha: lunar.getDaySha(),
      jieqi: lunar.getJieQi() || `${lunar.getPrevJieQi().getName()}后 / ${lunar.getNextJieQi().getName()}前`,
    },
    summary,
  };
}

export const SHICHEN_OPTIONS = [
  { zhi: '子', range: '23:00-00:59', hour: 0 },
  { zhi: '丑', range: '01:00-02:59', hour: 1 },
  { zhi: '寅', range: '03:00-04:59', hour: 3 },
  { zhi: '卯', range: '05:00-06:59', hour: 5 },
  { zhi: '辰', range: '07:00-08:59', hour: 7 },
  { zhi: '巳', range: '09:00-10:59', hour: 9 },
  { zhi: '午', range: '11:00-12:59', hour: 11 },
  { zhi: '未', range: '13:00-14:59', hour: 13 },
  { zhi: '申', range: '15:00-16:59', hour: 15 },
  { zhi: '酉', range: '17:00-18:59', hour: 17 },
  { zhi: '戌', range: '19:00-20:59', hour: 19 },
  { zhi: '亥', range: '21:00-22:59', hour: 21 },
];

export { TIAN_GAN, DI_ZHI, NAYIN, ganzhiIndex };
