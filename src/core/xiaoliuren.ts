import { LIUREN_GODS, LIUREN_MATTERS, ZHI_HOUR_NUM, type LiuRenGod } from '../data/xiaoliuren';

export interface XiaoLiuRenResult {
  mode: 'time' | 'random';
  lunarMonth: number;
  lunarDay: number;
  timeZhi: string;
  rawNumbers: [number, number, number];
  monthGod: LiuRenGod;
  dayGod: LiuRenGod;
  hourGod: LiuRenGod;
  result: LiuRenGod;
  matter: string;
  matterText: string;
  synthesis: string;
}

function step(start: number, count: number): number {
  return (start + count - 1) % 6;
}

export function castXiaoLiuRen(options: {
  mode: 'time' | 'random';
  lunarMonth?: number;
  lunarDay?: number;
  timeZhi?: string;
  matter?: string;
}): XiaoLiuRenResult {
  let monthNum: number;
  let dayNum: number;
  let hourNum: number;
  let timeZhi = options.timeZhi || '午';
  let lunarMonth = options.lunarMonth || 1;
  let lunarDay = options.lunarDay || 1;

  if (options.mode === 'random') {
    // 随机起卦：三次掷数分别对应月、日、时三宫落数
    const buf = new Uint32Array(3);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(buf);
    } else {
      for (let i = 0; i < 3; i++) buf[i] = Math.floor(Math.random() * 1000000);
    }
    monthNum = (buf[0] % 6) + 1;
    dayNum = (buf[1] % 6) + 1;
    hourNum = (buf[2] % 6) + 1;
    lunarMonth = monthNum;
    lunarDay = dayNum;
    const zhiKeys = Object.keys(ZHI_HOUR_NUM);
    timeZhi = zhiKeys[(hourNum + 2) % 12];
  } else {
    monthNum = Math.max(1, Math.min(12, lunarMonth));
    dayNum = Math.max(1, Math.min(30, lunarDay));
    hourNum = ZHI_HOUR_NUM[timeZhi] || 7;
  }

  const monthIdx = step(0, monthNum);
  const dayIdx = step(monthIdx, dayNum);
  const hourIdx = step(dayIdx, hourNum);
  const monthGod = LIUREN_GODS[monthIdx];
  const dayGod = LIUREN_GODS[dayIdx];
  const result = LIUREN_GODS[hourIdx];
  const matter = options.matter && LIUREN_MATTERS.includes(options.matter) ? options.matter : '求财';

  const synthesis = `月初落「${monthGod.name}」主起因与旧的态势，日宫落「${dayGod.name}」主当下过程，时宫落「${result.name}」主最终结果。` +
    `三宫以末宫为准：${result.quick} 综合来看${result.fortune === '大吉' || result.fortune === '吉' ? '趋势向好，可顺势而为' : result.fortune === '中平' ? '事多迁延，宜耐心周旋' : '阻力偏大，宜守静避险'}。` +
    ` ${result.timing}`;

  return {
    mode: options.mode,
    lunarMonth,
    lunarDay,
    timeZhi,
    rawNumbers: [monthNum, dayNum, hourNum],
    monthGod,
    dayGod,
    hourGod: result,
    result,
    matter,
    matterText: result.matters[matter] || result.detail,
    synthesis,
  };
}

export { LIUREN_GODS, LIUREN_MATTERS, ZHI_HOUR_NUM };
