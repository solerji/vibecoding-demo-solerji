import {
  buildLiuYaoChart, lineLabel, isKong, isYuePo, relationBetween,
  wangShuaiOf, relationOf, ZHI_WUXING, WUXING_SHENG, CHONG,
  type LiuYaoChart, type LiuYaoLine, type WuXing,
} from './liuyao';
import { classifyQuestion, type QuestionAnalysis } from './question';
import { buildPlainReading, type PlainEvidence, type PlainReading, type PlainTone } from './plainReading';
import { YAO_NAMES } from './yijing';
import { castMeihua, type MeihuaResult } from './meihua';
import { drawReading, interpretReading, getSpread, type SpreadId, type TarotReading } from './tarot';
import type { XiaoLiuRenResult } from './xiaoliuren';
import type { BaziResult } from './bazi';
import { GAN_WUXING, ZHI_WUXING as BAZI_ZHI_WUXING, TIAN_GAN, DI_ZHI } from '../data/bazi';

export type ProMethod = 'liuyao' | 'meihua' | 'xiaoliuren' | 'bazi' | 'waite' | 'lenormand';

export interface ProSection {
  title: string;
  source: string;
  content: string;
}

export interface ProReading {
  id: string;
  createdAt: string;
  method: ProMethod;
  analysis: QuestionAnalysis;
  verdict: string;
  tone: PlainTone;
  sections: ProSection[];
  /** 白话结论：直接回答用户实际问的那件事 */
  plain: PlainReading;
  timing: string;
  actions: string[];
  caveat: string;
  chart?: LiuYaoChart;
  meihua?: MeihuaResult;
  xiaoliuren?: XiaoLiuRenResult;
  bazi?: BaziResult;
  tarot?: TarotReading;
}

const ZHI_ORDER = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const SEASON_OF_WX: Record<WuXing, string> = { 木: '春季或寅卯月', 火: '夏季或巳午月', 土: '辰戌丑未月及季末', 金: '秋季或申酉月', 水: '冬季或亥子月' };

function judgeYaoState(chart: LiuYaoChart, line: LiuYaoLine): string {
  const wang = wangShuaiOf(line.naZhiWx, chart.yueJianWx);
  const dayRel = relationOf(chart.riZhiWx, line.naZhiWx);
  const dayText = dayRel === '生' ? '日辰生扶' : dayRel === '克' ? '日辰克制' : dayRel === '比和' ? '日辰比扶' : '日辰泄气';
  const flags: string[] = [];
  if (isKong(chart, line.naZhi)) flags.push('旬空（事未落实）');
  if (isYuePo(chart, line.naZhi)) flags.push('月破（根气受损）');
  if (relationBetween(line.naZhi, chart.riZhi) === '相冲') flags.push('日冲（動而不稳）');
  return `月建${chart.yueJian}（${chart.yueJianWx}）处「${wang}」，${dayText}${flags.length ? '，兼见' + flags.join('、') : ''}`;
}

/** 动爻化进/化退：同五行按十二支顺行者为进、逆行为退 */
function advanceType(fromZhi: string, toZhi: string): '化进' | '化退' | '回头生' | '回头克' | '化冲' | '平变' {
  const a = ZHI_ORDER.indexOf(fromZhi);
  const b = ZHI_ORDER.indexOf(toZhi);
  if (a < 0 || b < 0) return '平变';
  if (CHONG[fromZhi] === toZhi) return '化冲';
  if (ZHI_WUXING[fromZhi] === ZHI_WUXING[toZhi]) {
    const forward = (b - a + 12) % 12;
    if (forward === 1) return '化进';
    if (forward === 11) return '化退';
  }
  const fromWx = ZHI_WUXING[fromZhi];
  const toWx = ZHI_WUXING[toZhi];
  if (WUXING_SHENG[toWx] === fromWx) return '回头生';
  if (WUXING_SHENG[fromWx] === toWx) return '回头克';
  return '平变';
}

function pickYongShen(chart: LiuYaoChart, target: string): LiuYaoLine[] {
  if (target === '世爻') return [chart.lines[chart.shi - 1]];
  const found = chart.lines.filter((l) => l.liuQin === target);
  if (found.length <= 1) return found;
  // 动爻优先，其次旺相，再次近世
  return [...found].sort((a, b) => {
    const ma = a.isMoving ? 0 : 1;
    const mb = b.isMoving ? 0 : 1;
    if (ma !== mb) return ma - mb;
    const wa = ['旺', '相', '休', '囚', '死'].indexOf(wangShuaiOf(a.naZhiWx, chart.yueJianWx));
    const wb = ['旺', '相', '休', '囚', '死'].indexOf(wangShuaiOf(b.naZhiWx, chart.yueJianWx));
    if (wa !== wb) return wa - wb;
    return Math.abs(a.index - chart.shi) - Math.abs(b.index - chart.shi);
  });
}

/** 把爻辞中的吉凶词转译为结合方向的白话提示，不生硬套古文 */
function classicHint(ci: string, direction: string): string | null {
  const rules: Array<[RegExp, string]> = [
    [/利见大人|利涉大川|利往/, `出现「宜主动推进、借助关键人」之象，对${direction}意味着可把握明确机会`],
    [/无成有终|含章|从王事/, `提示「不争首功、依序配合」，对${direction}更宜稳扎稳打、留好交付记录`],
    [/无咎|利贞|贞吉/, `提示「守正可免咎」，对${direction}宜明确标准并坚持既定边界`],
    [/悔亡|有悔/, `提示「需修正先前做法」，对${direction}应先复盘再推进`],
    [/吝|厉|有险/, `提示「有小阻滞需谨慎」，对${direction}不宜冒进或口头定案`],
    [/凶|不利|勿用|有孚不终/, `提示「此时不宜强推」，对${direction}应暂停加码、先消除前置风险`],
    [/随有获得|有得|利/, `提示「有可获得之象」，对${direction}宜及时跟进落实`],
  ];
  for (const [re, text] of rules) if (re.test(ci)) return text;
  return null;
}

function verdictText(tone: ProReading['tone'], profile: QuestionAnalysis['profile'], condition: string): string {
  const prefix = {
    顺势: profile.strongVerdict,
    可调: '整体有推进空间，但需先满足条件、分步落实',
    宜守: profile.weakVerdict,
    待定: '卦象信息尚不聚焦，宜先厘清问题或待条件明朗',
  }[tone];
  return `${prefix}；关键前提：${condition}`;
}

const METHOD_NOTE: Record<ProMethod, string> = {
  liuyao: '按六爻的老规矩推：先看你要的那件事有没有底气，再看变化、双方关系和卦里的老话。',
  meihua: '按梅花易数推：看眼下格局、中途会经过什么、最后往哪走。',
  xiaoliuren: '按小六壬推：起因、过程、结果连起来看，以最后落到的那一宫定调。',
  bazi: '按八字推：看你本身的承接力、有利的方向，以及这几年走到哪一步。',
  waite: '按韦特塔罗推：结合抽到的位置、牌面朝向与相邻牌的关系读。',
  lenormand: '按雷诺曼推：以中间那张牌为主，连读相邻、横行与竖列。',
};

/** 统一挂白话结论，并把首页判词换成看得懂的一句话 */
function finishReading(r: Omit<ProReading, 'plain'>, evidence: PlainEvidence): ProReading {
  const plain = buildPlainReading(r.analysis, r.tone, evidence, METHOD_NOTE[r.method]);
  return { ...r, plain, verdict: plain.headline };
}

/** 会员专业解卦：六爻纳甲（主推，按《卜筮正宗》《增删卜易》六步体例） */
export function createLiuYaoReading(question: string, bits: string, movingYaos: number[], at: Date = new Date()): ProReading {
  const analysis = classifyQuestion(question);
  const chart = buildLiuYaoChart(bits, movingYaos, at);
  const { profile } = analysis;
  const sections: ProSection[] = [];

  // 第一步：问题与用神
  const yongs = pickYongShen(chart, profile.yongShen);
  const yong = yongs[0];
  const yongDesc = yong
    ? `${lineLabel(yong.index)}「${yong.liuQin}·${yong.naZhi}${yong.naZhiWx}」${yong.isShi ? '持世' : yong.isYing ? '临应' : ''}${yong.isMoving ? '发动' : '安静'}`
    : `卦中未见「${profile.yongShen}」明现`;
  sections.push({
    title: '一、定问题与取用神',
    source: '《卜筮正宗》· 一事一问、按类取用',
    content: `所问归入「${profile.label}」，识别依据：${analysis.matched.length ? analysis.matched.join('、') : '通盘问事'}；时间线索：${analysis.timeHint}。${analysis.suggestion} 按「${profile.yongReason}」，主取【${profile.yongShen}】为用神，辅以${profile.secondary}。本卦${chart.ben.fullName}属${chart.gong}宫（${chart.gongWx}·${chart.gongPosition}），${yongDesc}。`,
  });

  // 第二步：旺衰与空破
  let score = 0;
  let condition = '';
  if (yong) {
    const wang = wangShuaiOf(yong.naZhiWx, chart.yueJianWx);
    if (wang === '旺' || wang === '相') score += 2;
    else if (wang === '休') score -= 0.5;
    else score -= 1.5;
    const dayRel = relationOf(chart.riZhiWx, yong.naZhiWx);
    if (dayRel === '生' || dayRel === '比和') score += 1;
    else if (dayRel === '克') score -= 1;
    const kong = isKong(chart, yong.naZhi);
    const po = isYuePo(chart, yong.naZhi);
    if (kong) score -= 1;
    if (po) score -= 1.5;
    condition = `${kong ? '待用神出空填实' : po ? '待月破之气修复' : dayRel === '克' ? '外部压制减弱、得生扶承接' : '既定条件不逆转'}`;
    sections.push({
      title: '二、用神旺衰与空破',
      source: '《火珠林》月建日辰 · 《增删卜易》空破辨',
      content: `起卦于 ${chart.castTime}，月建${chart.yueJian}（${chart.yueJianWx}）、日辰${chart.riGan}${chart.riZhi}（${chart.riZhiWx}），旬空${chart.xunKong.join('') || '无'}、月破${chart.yuePo}。用神${yong.liuQin}${yong.naZhi}：${judgeYaoState(chart, yong)}。${kong ? '「空」表示事尚未实、暂难落地，不可径断为无；' : ''}${po ? '「破」表示根基受损，宜先修补条件；' : ''}${wang === '旺' || wang === '相' ? profile.strongVerdict : profile.weakVerdict}。`,
    });
  } else {
    score -= 1;
    condition = '用神显现或日月得气后再定';
    sections.push({
      title: '二、用神旺衰与空破',
      source: '《增删卜易》· 用神不现参日月',
      content: `卦中${profile.yongShen}未明现，传统有查伏神、以日月代看等法，各派取舍不一。此处不勉强附会：以月建${chart.yueJian}、日辰${chart.riGan}${chart.riZhi}与世爻${chart.lines[chart.shi - 1].liuQin}${chart.lines[chart.shi - 1].naZhi}参断，主此事尚未显形或暂未进入关键窗口。`,
    });
  }

  // 第三步：动爻与变爻
  if (chart.movingYaos.length) {
    const moveLines = chart.lines.filter((l) => l.isMoving);
    const parts = moveLines.map((l) => {
      const rel = yong ? relationOf(l.naZhiWx, yong.naZhiWx) : '比和';
      const relText = l.index === yong?.index ? '用神自动，事情主动生变' : rel === '生' ? '动而生用，为助力' : rel === '克' ? '动而克用，为压力' : '与用神比和，影响中性';
      if (rel === '克') score -= 0.8;
      if (rel === '生') score += 0.8;
      const adv = l.changedZhi ? advanceType(l.naZhi, l.changedZhi) : '平变';
      if (adv === '化进') score += 0.5;
      if (adv === '化退' || adv === '回头克' || adv === '化冲') score -= 0.5;
      if (adv === '回头生') score += 0.4;
      const advText = l.changedZhi
        ? `变出${l.changedLiuQin}${l.changedZhi}（${adv}${isKong(chart, l.changedZhi) ? '且变爻空亡' : ''}）`
        : '';
      return `${lineLabel(l.index)}${l.liuQin}${l.naZhi}发动 → ${relText}${advText ? '，' + advText : ''}`;
    });
    sections.push({
      title: '三、动爻与变爻',
      source: '《增删卜易》· 动变生克、进退、回头生克',
      content: `${parts.join('；')}。本卦${chart.ben.fullName}之${chart.bian.fullName}，动爻是变化的起点、变爻是落点；${chart.movingYaos.length > 1 ? '多爻齐动时以与用神直接相关者为主，其余作旁参。' : '此爻为全卦关键转捩。'} 注意：动不等于凶，动而生用为助，动而克用才是压力；动化回头克反而可能卸掉阻力。`,
    });
  } else {
    sections.push({
      title: '三、动爻与变爻',
      source: '《周易》· 静卦以本卦卦辞断',
      content: '六爻皆静，无动变引出，主当下格局尚未启动，以本卦卦辞与用神月日旺衰为主，宜依现有条件稳步观察，不宜凭空催动。',
    });
  }

  // 第四步：世应
  const shi = chart.lines[chart.shi - 1];
  const ying = chart.lines[chart.ying - 1];
  const syRel = relationBetween(shi.naZhi, ying.naZhi);
  const syTone = syRel === '相合' ? '主客有牵引、易沟通，但合中带冲时须防反覆' : syRel === '同气' ? '双方立场相近、力量相当' : syRel === '相冲' ? '主客相背、立场易冲突，宜先化解分歧' : relationOf(shi.naZhiWx, ying.naZhiWx) === '生' ? '我方生应，主动投入较多，需留意消耗' : relationOf(ying.naZhiWx, shi.naZhiWx) === '生' ? '应生世，外部条件向我靠拢' : relationOf(shi.naZhiWx, ying.naZhiWx) === '克' ? '世克应，我方可推动但较费力' : '应克世，外部压力偏大，宜稳守待机';
  if (syRel === '相冲') score -= 0.6;
  if (relationOf(ying.naZhiWx, shi.naZhiWx) === '生') score += 0.6;
  sections.push({
    title: '四、世应与主客关系',
    source: '京房《京氏易传》· 世应诀',
    content: `世爻${lineLabel(shi.index)}「${shi.liuQin}${shi.naZhi}」代表问卦人，应爻${lineLabel(ying.index)}「${ying.liuQin}${ying.naZhi}」代表对方或外部环境；二者地支${syRel}。${syTone}。世应只说明关系结构，不替代用神定成败。`,
  });

  // 第五步：卦辞与爻辞（结合问题方向转译）
  const classicParts: string[] = [
    `【本卦·${chart.ben.fullName}】卦辞：${chart.ben.guaCi}`,
    `大象：${chart.ben.daXiang}`,
  ];
  if (chart.movingYaos.length) {
    classicParts.push(`【变卦·${chart.bian.fullName}】卦辞：${chart.bian.guaCi}`);
    for (const m of chart.movingYaos) {
      const ci = chart.ben.yaoCi[m - 1] || '';
      const hint = classicHint(ci, profile.label);
      classicParts.push(`${lineLabel(m)}爻辞：${ci}${chart.ben.xiaoXiang[m - 1] ? `（《象》曰：${chart.ben.xiaoXiang[m - 1]}）` : ''}${hint ? `\n→ 落在「${profile.label}」上：${hint}。` : ''}`);
    }
  } else {
    classicParts.push('静卦无动爻，以本卦卦辞与大象为纲。');
  }
  sections.push({
    title: '五、卦辞与动爻爻辞',
    source: '《周易》经传 · 象数义理互参',
    content: classicParts.join('\n'),
  });

  // 第六步：应期（只给区间，不给死日子）
  let timing = '静卦且用神清静，宜以一个月内为观察节点';
  if (yong) {
    const kong = isKong(chart, yong.naZhi);
    const he = Object.entries({ 子: '丑', 寅: '亥', 卯: '戌', 辰: '酉', 巳: '申', 午: '未' });
    const pair = he.find(([a, b]) => a === yong.naZhi || b === yong.naZhi);
    const clues: string[] = [];
    if (kong) clues.push(`用神${yong.naZhi}旬空，出空/填实之期（${yong.naZhi}值日或${SEASON_OF_WX[yong.naZhiWx]}）`);
    if (pair) clues.push(`逢合引动（${pair[0]}${pair[1]}相关日月）`);
    if (chart.movingYaos.length) {
      const firstMover = chart.lines[chart.movingYaos[0] - 1];
      clues.push(`动爻${firstMover.naZhi}值日或值月`);
    }
    if (!clues.length) clues.push(`用神${yong.naZhiWx}当令之期（${SEASON_OF_WX[yong.naZhiWx]}）`);
    timing = `参考窗口：${clues.join('；')}。${analysis.timeHint !== '未限定具体时限' ? `结合所问「${analysis.timeHint}」核对。` : ''}应期只提示「更可能被引发的时段」，不作具体日期承诺。`;
  } else {
    timing = '用神未明现，宜待事态显形或把问题收窄为单一可验证事件后再定应期；不作日期承诺。';
  }
  sections.push({
    title: '六、应期线索',
    source: '《卜筮正宗》· 出空、逢合、逢冲、动爻值日（区间参考）',
    content: timing,
  });

  // 专业边界 + 行动清单
  const tone: ProReading['tone'] = !yong ? '待定' : score >= 2 ? '顺势' : score >= 0 ? '可调' : '宜守';
  const actions = [
    ...profile.actions,
    ...(yong && isKong(chart, yong.naZhi) ? ['当前用神空亡，先补齐手续、资料或对方确认，待「实」再定'] : []),
    ...(syRel === '相冲' ? ['世应相冲，先做一次立场对齐，避免在信息不对称下推进'] : []),
  ];
  const caveat = `※ 装卦（八宫、世应、纳支、六亲、六神、月日）为可复核的规则推算；取用神与断吉凶属传统解释体系，不同流派或有分歧。以上为传统文化研习与自我反思参考，不构成医疗、法律、投资或现实决策建议。${profile.pitfalls.length ? ' 常见读偏：' + profile.pitfalls.join('；') + '。' : ''}`;

  const yongKong = yong ? isKong(chart, yong.naZhi) : false;
  const yongPo = yong ? isYuePo(chart, yong.naZhi) : false;
  const yongWang = yong ? wangShuaiOf(yong.naZhiWx, chart.yueJianWx) : '';
  const yongDay = yong ? relationOf(chart.riZhiWx, yong.naZhiWx) : '比和';
  const evidence: PlainEvidence = {
    sign: `${chart.ben.fullName}${chart.movingYaos.length ? `（${chart.movingYaos.length} 爻动）→ ${chart.bian.fullName}` : '（静卦）'}`,
    positives: [
      ...(yongWang === '旺' || yongWang === '相' ? ['你要的那件事眼下底气足，有支撑它落地的条件'] : []),
      ...(yongDay === '生' || yongDay === '比和' ? ['当下的外部环境在帮你，不是拖后腿'] : []),
      ...(chart.lines.some((l) => l.isMoving && yong && relationOf(l.naZhiWx, yong.naZhiWx) === '生') ? ['有新的变化正在往有利的方向推'] : []),
      ...(relationOf(ying.naZhiWx, shi.naZhiWx) === '生' ? ['对方或外部条件在向你这边靠'] : []),
    ],
    negatives: [
      ...(yongKong ? ['事情还没真正落实，多半卡在手续、资料或对方没给准话'] : []),
      ...(yongPo ? ['根基有缺口，先修补条件比催进度有用'] : []),
      ...(yongDay === '克' ? ['外部有力量压着这件事，推进会吃力'] : []),
      ...(syRel === '相冲' ? ['双方想法不一致，容易来回反复'] : []),
      ...(!yong ? ['卦里没直接出现你要的那件事，说明它还没显形'] : []),
    ],
    change: chart.movingYaos.length ? `有 ${chart.movingYaos.length} 处变化点，说明事情正在动，不是停在原样` : '六处都静，眼下格局还没启动，先别急着催',
    relation: syRel === '相合' ? '双方有牵引、好沟通，但要防反复'
      : syRel === '相冲' ? '双方立场相背，先对齐再谈推进'
        : relationOf(ying.naZhiWx, shi.naZhiWx) === '生' ? '外部条件偏向你这边'
          : relationOf(shi.naZhiWx, ying.naZhiWx) === '克' ? '你能推得动，但会比较费劲'
            : '双方力量相当，谈不上谁占优势',
    classic: chart.movingYaos.length ? '有变化点时看变化往哪走，别只盯吉凶字眼' : '静卦以整体格局为准，不必自己催动',
    condition: yongKong ? '把手续、资料或对方的明确确认拿到手'
      : yongPo ? '先把根基上的缺口补好'
        : syRel === '相冲' ? '找对方做一次立场对齐'
          : yongDay === '克' ? '等外部压力减弱，或找到能帮上忙的人'
            : '把已经谈好的条件落实成可核对的东西',
    timingHint: yongKong ? '这件事真正落实之后的一到两个月' : chart.movingYaos.length ? '变化被引动的近期（数周内）' : '接下来一两个月',
  };

  return finishReading({
    id: `pro_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
    method: 'liuyao',
    analysis,
    verdict: verdictText(tone, profile, condition),
    tone,
    sections,
    timing,
    actions,
    caveat,
    chart,
  }, evidence);
}

/** 会员专业解卦：梅花易数（体用诀 + 本互变 + 卦爻辞） */
export function createMeihuaReading(question: string, result?: MeihuaResult): ProReading {
  const analysis = classifyQuestion(question);
  const { profile } = analysis;
  const m = result || castMeihua({ mode: 'random' });
  const sections: ProSection[] = [
    {
      title: '一、问题与体用定位',
      source: '《梅花易数》· 占断总诀',
      content: `所问归入「${profile.label}」，识别依据：${analysis.matched.join('、') || '通盘问事'}；时间线索：${analysis.timeHint}。${analysis.suggestion} 按「动爻所在之卦为用、静卦为体」，体卦${m.ti.name}（${m.ti.wuxing}）代表自身，用卦${m.yong.name}（${m.yong.wuxing}）代表所问之事。`,
    },
    {
      title: '二、体用生克与吉凶量级',
      source: '《梅花易数》· 体用诀（体一用百）',
      content: `体用关系为「${m.relation.label}」（${m.relation.fortune}）：${m.relation.desc} 生体多者愈吉、克体多者愈凶；${m.relation.fortune === '吉' ? profile.strongVerdict : profile.weakVerdict}。`,
    },
    {
      title: '三、本卦、互卦与变卦',
      source: '《梅花易数》· 本卦现状、互卦过程、变卦结局',
      content: `本卦「${m.ben.fullName}」：${m.ben.guaCi}\n互卦「${m.hu.fullName}」示中途过程：${m.hu.guaCi}\n变卦「${m.bian.fullName}」示最终走向：${m.bian.guaCi}\n动爻在第${m.movingYao}爻（${YAO_NAMES[m.movingYao - 1]}爻）：${m.ben.yaoCi[m.movingYao - 1] || '无爻辞'}${m.ben.yaoCi[m.movingYao - 1]?.endsWith('。') ? '' : '。'}先看卦辞爻辞，再论体用生克，不可执于一端。`,
    },
    {
      title: '四、错卦与综卦旁参',
      source: '《周易》· 错综相参',
      content: `错卦「${m.cuo.fullName}」反观对立面，综卦「${m.zong.fullName}」换位审视；${profile.pitfalls[0] ? '需防：' + profile.pitfalls[0] + '。' : ''}`,
    },
  ];
  const tone: ProReading['tone'] = m.relation.fortune === '吉' ? '顺势' : m.relation.fortune === '平' ? '可调' : '宜守';
  const timing = `应期参考：取生扶体卦之卦气，如${SEASON_OF_WX[m.ti.wuxing]}或体卦${m.ti.wuxing}当令之日月；${analysis.timeHint !== '未限定具体时限' ? `与所问「${analysis.timeHint}」对照。` : ''}仅作时段提示，不作具体日期承诺。`;
  const good = m.relation.fortune === '吉';
  const bad = m.relation.fortune === '凶';
  const evidence: PlainEvidence = {
    sign: `${m.ben.fullName}（第 ${m.movingYao} 爻动）→ ${m.bian.fullName}`,
    positives: good ? ['眼下的主客关系对你有利，事情有顺着走的底子'] : [],
    negatives: bad ? ['主客关系对你不太友好，硬推容易消耗自己'] : [],
    change: `中途会经历「${m.hu.fullName}」这段过程，最后落到「${m.bian.fullName}」`,
    relation: good ? '你这边比事情本身更有主动权' : bad ? '外部牵制偏大，先减负再谈推进' : '双方差不多，成不成主要看具体条件',
    classic: '现状、过程、结果要连起来看，别只盯一个卦名',
    condition: bad ? '先把消耗你的那部分减下来' : '把中途最容易卡住的环节预先安排好',
    timingHint: '接下来一两个月',
  };
  return finishReading({
    id: `pro_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
    method: 'meihua',
    analysis,
    verdict: verdictText(tone, profile, `体用「${m.relation.label}」之条件能够维持`),
    tone,
    sections,
    timing,
    actions: profile.actions,
    caveat: '※ 梅花易数以象数体用为主，须结合事理常情变通，忌胶柱鼓瑟；外应仅作辅助。以上为传统文化研习与娱乐参考，不构成现实决策建议。',
    meihua: m,
  }, evidence);
}

/** 会员专业解卦：韦特塔罗 / 雷诺曼（问题导向牌阵解读） */
export function createTarotReading(
  question: string,
  deck: 'waite' | 'lenormand',
  spreadId: SpreadId,
  allowReversed = true,
  existing?: TarotReading,
): ProReading {
  const analysis = classifyQuestion(question || existing?.question || '');
  const { profile } = analysis;
  const spread = getSpread(deck, spreadId);
  const base = existing || drawReading(deck, spread, question, allowReversed);
  const t = existing || interpretReading(base);
  const sections: ProSection[] = [
    {
      title: '一、问题聚焦与牌阵',
      source: deck === 'waite' ? '韦特体系 · 问题导向牌阵读法' : '雷诺曼 36 张 · 中心牌与相邻连读',
      content: `所问归入「${profile.label}」，识别依据：${analysis.matched.join('、') || '通盘问事'}；时间线索：${analysis.timeHint}。${analysis.suggestion} 选用「${spread.name}」（${spread.count} 张）：${spread.desc} ${deck === 'waite' ? profile.tarotFocus : profile.lenormandFocus}。`,
    },
    ...t.deepLines.map((line, i) => ({
      title: i === t.deepLines.length - 1 ? '综合与行动脉络' : `第 ${i + 1} 层解读`,
      source: deck === 'waite' ? '《塔罗图解》牌义 + 位置与正逆位' : '雷诺曼象征体系 + 相邻牌组合',
      content: line,
    })),
  ];
  const shadow = deck === 'lenormand' ? t.deepLines.join('').includes('阴影牌偏多') : t.deepLines.join('').includes('逆位') && t.basicLines.length > 3;
  const tone: ProReading['tone'] = shadow ? '可调' : '顺势';
  const revCount = t.drawn.filter((d) => d.reversed).length;
  const evidence: PlainEvidence = {
    sign: `${spread.name}（${t.drawn.length} 张）`,
    positives: shadow ? ['牌里给了明确的行动提示，能落到具体事上'] : ['牌面整体顺，没有明显的反向信号'],
    negatives: revCount >= Math.ceil(t.drawn.length / 2) ? [`有 ${revCount} 张逆位，提示内部犹豫或节奏被拖住`] : [],
    change: `抽到 ${t.drawn.length} 张牌，${deck === 'waite' ? '按位置一张张对照你问的事' : '按中心牌与相邻牌连起来读'}`,
    relation: '重点看「你这边」和「外部条件」有没有对上',
    classic: '牌面提示的是倾向与容易忽略的地方，不是写死的结果',
    condition: '把牌面提示的那一步变成一次能验证的具体行动',
    timingHint: '接下来几周',
  };
  return finishReading({
    id: `pro_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: t.createdAt,
    method: deck,
    analysis,
    verdict: verdictText(tone, profile, '牌面所示条件不被人为打断，并以具体行动验证'),
    tone,
    sections,
    timing: `时间线索：${analysis.timeHint}。西方象征卡牌不提供精确应期，请结合「${profile.label}」的现实流程节点观察。`,
    actions: profile.actions,
    caveat: '※ 塔罗与雷诺曼为西方传统象征卡牌，解读属象征性文本推演，仅供文化研习与自我反思，不构成现实决策建议。',
    tarot: t,
  }, evidence);
}

/** 小六壬专业解卦（三宫连断 + 末宫定吉凶 + 分类参断） */
export function createXiaoLiuRenReading(question: string, result: XiaoLiuRenResult): ProReading {
  const analysis = classifyQuestion(question || `问${result.matter}`);
  const { profile } = analysis;
  const g = result.result;
  const tone: ProReading['tone'] = g.fortune === '大吉' || g.fortune === '吉' ? '顺势'
    : g.fortune === '中平' ? '可调' : '宜守';
  const condition = g.name === '空亡' ? '待事态填实、避免落空'
    : g.name === '留连' ? '耐心等待拖延环节走完'
    : g.name === '赤口' ? '先化解口舌与条款分歧'
    : '三宫递进不发生反覆';

  const sections: ProSection[] = [
    {
      title: '一、定问题与三宫起数',
      source: '《小六壬》· 月日时顺数六神',
      content: `所问归入「${profile.label}」，识别依据：${analysis.matched.join('、') || `所占事项「${result.matter}」`}；时间线索：${analysis.timeHint}。${analysis.suggestion} 起数：${result.mode === 'time' ? `农历${result.lunarMonth}月${result.lunarDay}日、${result.timeZhi}时` : `随机三数 ${result.rawNumbers.join('·')}`}，自「大安」起月顺数，月落「${result.monthGod.name}」、日落「${result.dayGod.name}」、时落「${g.name}」。`,
    },
    {
      title: '二、三宫递进：起因 · 过程 · 结果',
      source: '《小六壬》· 月宫主因、日宫主过程、时宫主结果',
      content: `月宫「${result.monthGod.name}」（${result.monthGod.fortune}）示起因与既有态势：${result.monthGod.quick}\n日宫「${result.dayGod.name}」（${result.dayGod.fortune}）示当下推进：${result.dayGod.quick}\n时宫「${g.name}」（${g.fortune}）为末宫定结果：${g.quick}\n三宫连看：起于${result.monthGod.name}、经${result.dayGod.name}、终于${g.name}；末宫为断，前二宫说明来路与过程，不可只看末宫一字定吉凶。`,
    },
    {
      title: '三、末宫断语与分类参断',
      source: '《小六壬》六神断 · 分类占参看',
      content: `【${g.name}·${g.fortune}】${g.detail}\n【问「${result.matter}」】${result.matterText}\n【落在「${profile.label}」】${profile.focus}。${tone === '顺势' ? profile.strongVerdict : profile.weakVerdict}`,
    },
    {
      title: '四、五行方位与应期线索',
      source: '《小六壬》· 五行方位、时辰应期',
      content: `末宫五行属${g.wuxing}，方位${g.direction}，色${g.color}，数${g.numbers}；应期参看「${g.timing}」。${analysis.timeHint !== '未限定具体时限' ? `与所问「${analysis.timeHint}」对照。` : ''}应期只作时段参考，不作具体日期承诺。`,
    },
  ];

  const evidence: PlainEvidence = {
    sign: `${result.monthGod.name} → ${result.dayGod.name} → ${g.name}（末宫 ${g.fortune}）`,
    positives: g.fortune === '大吉' || g.fortune === '吉' ? [`末宫落在「${g.name}」，整体偏向顺`] : [],
    negatives: g.name === '空亡' ? ['末宫空亡，容易白忙一场或信息不实']
      : g.name === '赤口' ? ['末宫赤口，容易卡在口舌和条款上']
        : g.name === '留连' ? ['末宫留连，事情会拖，急不来'] : [],
    change: `从${result.monthGod.name}（起因）经${result.dayGod.name}（过程）走到${g.name}（结果）`,
    relation: '三宫连起来看，别只盯最后一个字',
    classic: (g.quick || '按末宫的性子安排节奏').replace(/[。；]+$/, ''),
    condition: g.name === '空亡' ? '先确认信息真实、能落地，别接空头承诺'
      : g.name === '留连' ? '把一直拖着的那个环节走完'
        : g.name === '赤口' ? '先把条款和分歧落到书面'
          : '按三宫递进的节奏一步步走',
    timingHint: (g.timing || '近期几天到一两个月').replace(/[。；]+$/, '').slice(0, 40),
  };

  return finishReading({
    id: `pro_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
    method: 'xiaoliuren',
    analysis,
    verdict: verdictText(tone, profile, condition),
    tone,
    sections,
    timing: `末宫「${g.name}」应期：${g.timing}${analysis.timeHint !== '未限定具体时限' ? `；结合所问「${analysis.timeHint}」核对。` : ''}`,
    actions: [...profile.actions, ...(g.name === '赤口' ? ['涉及条款与沟通，先落书面、避免口头争执'] : []), ...(g.name === '空亡' ? ['先确认信息是否真实可落地，暂缓空头承诺'] : [])],
    caveat: '※ 小六壬属民间简便占法，以三宫顺数与末宫断为主，宜结合事理常情参看。以上为传统文化研习与娱乐参考，不构成现实决策建议。',
    xiaoliuren: result,
  }, evidence);
}

/** 八字专业解卦（子平体例：日主旺衰 → 喜用 → 按问题取十神 → 大运流年） */
const DIRECTION_SHISHEN: Record<QuestionAnalysis['profile']['id'], string[]> = {
  love: ['正财', '偏财', '正官', '七杀'],
  career: ['正官', '七杀', '正印', '偏印'],
  wealth: ['正财', '偏财', '食神', '伤官'],
  study: ['正印', '偏印', '食神', '伤官'],
  family: ['正印', '偏印', '比肩', '劫财'],
  health: ['比肩', '劫财', '食神', '伤官'],
  travel: ['比肩', '劫财', '正财', '偏财'],
  lost: ['正财', '偏财', '食神', '伤官'],
  legal: ['正官', '七杀', '正印', '偏印'],
  cooperation: ['正财', '偏财', '比肩', '劫财'],
  decision: ['比肩', '劫财', '正官', '七杀'],
  general: ['比肩', '劫财', '正官', '七杀'],
};

export function createBaziReading(question: string, result: BaziResult): ProReading {
  const analysis = classifyQuestion(question || '通盘看命局与大运');
  const { profile } = analysis;
  const focusGan = DIRECTION_SHISHEN[profile.id];
  const allShiShen = result.pillars.flatMap((p) => [p.ganShiShen, ...p.zhiShiShen]);
  const norm = (s: string) => s.replace(/^[正偏]/, '');
  const hits = [...new Set(allShiShen.filter((s) => focusGan.some((g) => norm(g) === norm(s))))];
  const favorableHits = result.favorable;
  const unfavorableHits = result.unfavorable;
  const yearGan = result.liuNian[0];
  const thisYear = new Date().getFullYear();
  const curYun = result.daYun.find((d) => d.startYear <= thisYear && thisYear <= d.startYear + (d.endAge - d.startAge)) || result.daYun[0];
  const yunFavors = !!curYun && (
    favorableHits.includes(GAN_WUXING[Math.max(0, TIAN_GAN.indexOf(curYun.ganZhi[0] as typeof TIAN_GAN[number]))]) ||
    favorableHits.includes(BAZI_ZHI_WUXING[Math.max(0, DI_ZHI.indexOf(curYun.ganZhi[1] as typeof DI_ZHI[number]))])
  );

  const score = (result.strength === '中和' ? 1 : 0) + (hits.length ? 1 : 0) + (yunFavors ? 1 : 0) - (unfavorableHits.length > favorableHits.length ? 1 : 0);
  const tone: ProReading['tone'] = score >= 2 ? '顺势' : score >= 0 ? '可调' : '宜守';
  const condition = `所问「${profile.label}」之十神得喜用生扶、且大运流年不逆其势`;

  const sections: ProSection[] = [
    {
      title: '一、定问题与命局定位',
      source: '《渊海子平》· 以日主为我、按事取十神',
      content: `所问归入「${profile.label}」，识别依据：${analysis.matched.join('、') || '通盘问命'}；时间线索：${analysis.timeHint}。四柱「${result.pillars.map((p) => p.gan + p.zhi).join(' ')}」，日主${result.dayMaster}${result.dayMasterWuXing}，生于${result.pillars[1].zhi}月。就「${profile.label}」而言，重点看${focusGan.join('、')}类十神与${result.favorable.join('、')}（喜用）的承接关系。`,
    },
    {
      title: '二、日主旺衰与喜用取舍',
      source: '《滴天髓》· 旺者抑之、弱者扶之；《穷通宝鉴》调候',
      content: `日主强弱：${result.strength}（${result.strengthScore}%），调候：${result.tiaohou.replace(/[。；]+$/, '')}。喜用神取【${result.favorable.join('、')}】，忌神为【${result.unfavorable.join('、')}】。${result.summary.replace(/[。；]+$/, '')}。五行占比以${(Object.entries(result.wuxingPercent).sort((a, b) => b[1] - a[1])[0][0] as string)}为最、${(Object.entries(result.wuxingPercent).sort((a, b) => a[1] - b[1])[0][0] as string)}为少。`,
    },
    {
      title: '三、十神与所问之事',
      source: '《子平真诠》· 十神取象与透藏',
      content: `四柱中与「${profile.label}」相关的十神：${hits.length ? hits.join('、') : '未明显透出'}；${hits.length ? '说明此类议题在命局中有对应落点，需再审其旺衰喜忌与位置（年月主早年与外界、日时主自身与结果）。' : '此类十神未明现，往往意味着需靠后天具体经营补足，或应期另看大运流年引动。'} ${profile.focus}`,
    },
    {
      title: '四、大运流年与时机',
      source: '《渊海子平》· 大运司十年、流年司一岁',
      content: `${result.startYun}。当前大运${curYun ? `${curYun.ganZhi}（${curYun.startAge}-${curYun.endAge}岁，${curYun.shiShen}）` : '未起运'}，${yearGan ? `流年${yearGan.year}${yearGan.ganZhi}（${yearGan.shiShen}）` : ''}。${yunFavors ? '大运干支与喜用五行相合，较利于顺势推进。' : '大运干支未必尽合喜用，宜稳扎稳打、以可控投入为主。'} 流年只作节律参考，不作具体事件断言。`,
    },
    {
      title: '五、神煞与行动参照',
      source: '《渊海子平》神煞篇 · 仅作辅助参看',
      content: `命局神煞：${result.shenSha.length ? [...new Map(result.shenSha.map((s) => [s.name, s])).values()].map((s) => s.name).join('、') : '四柱未逢常见神煞'}。神煞只作象意点缀，不凌驾于旺衰喜用之上。针对「${profile.label}」：${profile.actions.join('；')}。`,
    },
  ];

  const evidence: PlainEvidence = {
    sign: `四柱 ${result.pillars.map((p) => p.gan + p.zhi).join(' ')}`,
    positives: [
      ...(result.strength === '中和' ? ['命局本身比较均衡，抗压和承接能力不差'] : []),
      ...(hits.length ? [`命局里能找到与「${profile.label}」对应的位置，这类事不是全无根`] : []),
      ...(yunFavors ? ['当前大运的方向对你有利，适合顺势安排'] : []),
    ],
    negatives: [
      ...(!hits.length ? ['命局里这类事没有明显落点，更多要靠后天经营'] : []),
      ...(!yunFavors ? ['大运方向与有利条件不完全同步，投入要可控'] : []),
    ],
    change: curYun ? `现在走${curYun.ganZhi}这步大运${yearGan ? `，今年是${yearGan.ganZhi}` : ''}` : '尚未起运，按现实节奏走',
    relation: '命局给的是长期倾向，具体这件事仍要看眼下条件',
    classic: '八字看的是节律与偏向，不替你决定某一件事',
    condition: '把所问之事落成一个有时间、有标准的具体动作',
    timingHint: curYun ? `${curYun.ganZhi}这步大运内、今年之内` : '接下来一两年',
  };

  return finishReading({
    id: `pro_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
    method: 'bazi',
    analysis,
    verdict: verdictText(tone, profile, condition),
    tone,
    sections,
    timing: `${result.startYun}；可结合${curYun ? `${curYun.ganZhi}大运与流年${yearGan?.ganZhi || ''}` : '起运节点'}及${profile.label}的现实流程节点观察，不作具体日期承诺。`,
    actions: profile.actions,
    caveat: '※ 八字以四柱、旺衰、喜用、十神与大运流年为推演框架，属传统命理文化体系；出生时刻误差、流派取舍都会影响结论。以上仅供文化研习与自我反思，不构成人生、医疗、投资等决策建议。',
    bazi: result,
  }, evidence);
}

export const PRO_METHODS: { id: ProMethod; name: string; desc: string; icon: string }[] = [
  { id: 'liuyao', name: '六爻纳甲', desc: '用神·月日旺衰·动变·世应·应期', icon: '䷀' },
  { id: 'meihua', name: '梅花易数', desc: '体用生克·本互变·卦爻辞', icon: '䷽' },
  { id: 'waite', name: '韦特塔罗', desc: '问题导向牌阵·正逆位·元素平衡', icon: '🃏' },
  { id: 'lenormand', name: '雷诺曼', desc: '中心牌·相邻连读·行竖脉络', icon: '❀' },
];

export const PRO_SPREADS: Record<'waite' | 'lenormand', SpreadId[]> = {
  waite: ['three', 'five', 'celtic'],
  lenormand: ['three', 'five', 'grid'],
};
