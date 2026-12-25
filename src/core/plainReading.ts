/** 白话解读：把卦/牌的规则推算翻译成「看得懂、对得上实际那件事」的结论 */
import type { QuestionAnalysis } from './question';

export type PlainTone = '顺势' | '可调' | '宜守' | '待定';

/** 各占法把自己的真实数据翻译成人话证据后交给这里 */
export interface PlainEvidence {
  /** 卦/牌名，如「雷水解（1 爻动）→ 雷风恒」 */
  sign: string;
  /** 有利信号（人话） */
  positives: string[];
  /** 阻滞信号（人话） */
  negatives: string[];
  /** 当前是变动中还是静止 */
  change: string;
  /** 双方/主客关系 */
  relation: string;
  /** 典籍提示的白话转述 */
  classic: string;
  /** 最关键的那个前提条件（人话、可操作） */
  condition: string;
  /** 白话时间窗口 */
  timingHint: string;
}

export interface PlainReading {
  /** 复述用户的问题，确认「解的是这件事」 */
  echo: string;
  /** 一句话结论 */
  headline: string;
  /** 直接回答 */
  answer: string;
  /** 人话理由 */
  reasons: string[];
  /** 下一步具体动作 */
  nextSteps: string[];
  /** 有条件的判断句 */
  ifThen: string;
  /** 白话时间窗口 */
  timing: string;
  /** 对用户提到的现实背景的回应 */
  backgroundNote: string;
  /** 术语说明（供专业依据区使用） */
  methodNote: string;
}

const SHORT_VERDICT: Record<PlainTone, string> = {
  顺势: '偏向能成，可以往前推',
  可调: '有机会，但要先补一步',
  宜守: '眼下别硬推，先补条件',
  待定: '信息不够，先把问题收窄',
};

function answerSentence(askType: QuestionAnalysis['askType'], tone: PlainTone, focus: string, timingHint: string): string {
  const f = `「${focus}」`;
  if (askType === 'should') {
    return {
      顺势: `${f}，偏向可以做，但先把成本和退路算清楚再定`,
      可调: `${f}，可以做，但建议分小步验证，别一次押满`,
      宜守: `${f}，眼下不建议做，先把缺的条件补上再说`,
      待定: `${f}，先别急着拍板，把两个选项的现实代价列出来再判断`,
    }[tone];
  }
  if (askType === 'when') {
    return tone === '宜守' || tone === '待定'
      ? `${f}，现在还不到谈时间的时候，先把前置条件补齐`
      : `${f}，更可能落在${timingHint}这段窗口，而不是能定死到某一天`;
  }
  if (askType === 'how') {
    return {
      顺势: `${f}，做法上宜主动推进，并借力关键的人或资源`,
      可调: `${f}，做法上先补条件、再分步落实，别一次做完`,
      宜守: `${f}，做法上先减压、守住边界，不加码`,
      待定: `${f}，先把问题拆成一件能验证的小事再看`,
    }[tone];
  }
  if (askType === 'what') {
    return {
      顺势: `${f}，更可能往有进展的方向走，前提是条件别被自己打断`,
      可调: `${f}，中间会反复，得先解决一个卡点`,
      宜守: `${f}，短期偏向停一停再调整，不等于直接变坏`,
      待定: `${f}，变数还多，现在不给方向断言`,
    }[tone];
  }
  return {
    顺势: `${f}，偏向能成，现在有条件往下推`,
    可调: `${f}，有机会，但要先补一个条件，不能只等结果`,
    宜守: `${f}，眼下条件不足，硬推容易落空，先停一步更稳`,
    待定: `${f}，现在还看不准，信息不够，建议把问题收窄后再问`,
  }[tone];
}

/** 兜底：万一把术语带进白话区，也换成日常说法 */
function humanize(text: string): string {
  const map: Array<[RegExp, string]> = [
    [/用神/g, '你要的那件事'], [/旬空/g, '还没落实'], [/月破/g, '根基有缺口'],
    [/世应/g, '双方'], [/体用/g, '主客'], [/动爻/g, '变化点'], [/变爻/g, '变化的落点'],
    [/十神/g, '命局里的对应位置'], [/喜用/g, '有利的五行'], [/纳甲/g, '装卦规则'],
    [/旺衰/g, '底气足不足'], [/回头克/g, '变化之后反而受阻'], [/化进/g, '变化后更有力'],
    [/化退/g, '变化后势头减弱'], [/官鬼/g, '外部压力'], [/妻财/g, '钱财与结果'],
    [/父母爻/g, '文书手续'], [/兄弟爻/g, '竞争与消耗'], [/子孙爻/g, '后续支撑'],
    [/卦辞|爻辞/g, '卦里的老话'], [/《[^》]+》/g, '古籍'],
  ];
  return map.reduce((s, [re, to]) => s.replace(re, to), text);
}

export function buildPlainReading(
  analysis: QuestionAnalysis,
  tone: PlainTone,
  evidence: PlainEvidence,
  methodNote: string,
): PlainReading {
  const { raw, focus, askType, background, timeHint, profile } = analysis;
  const echo = raw
    ? `你问的是「${raw.slice(0, 60)}${raw.length > 60 ? '…' : ''}」`
    : '你还没写具体要问的事，下面先按这一卦的整体意思说';
  const sentence = humanize(answerSentence(askType, tone, focus, evidence.timingHint || '接下来一两个月'));
  const headline = `${focus}：${SHORT_VERDICT[tone]}`;

  const answerParts = [sentence + '。'];
  if (evidence.sign) answerParts.push(`这次是「${evidence.sign}」，${humanize(evidence.change)}。`);
  if (tone === '可调' || tone === '宜守') {
    answerParts.push(`关键不在吉凶，而在${humanize(evidence.condition || '把缺的条件补上')}这一步。`);
  }
  const answer = answerParts.join('');

  const reasons: string[] = [];
  for (const p of evidence.positives.slice(0, 2)) reasons.push(`有利的是：${humanize(p)}。`);
  for (const n of evidence.negatives.slice(0, 2)) reasons.push(`卡住的是：${humanize(n)}。`);
  if (reasons.length < 3 && evidence.relation) reasons.push(`双方关系：${humanize(evidence.relation)}。`);
  if (reasons.length < 3 && evidence.classic) reasons.push(`卦里的老话提醒：${humanize(evidence.classic)}。`);
  if (reasons.length < 3 && evidence.change) reasons.push(`眼下的状态：${humanize(evidence.change)}。`);
  if (reasons.length < 3) reasons.push('这次没有明显的助力或阻力信号，更像是在等条件明朗。');

  const nextSteps: string[] = [];
  if (evidence.condition) nextSteps.push(`先做这一步：${humanize(evidence.condition)}。`);
  for (const a of profile.actions.slice(0, nextSteps.length ? 2 : 3)) nextSteps.push(humanize(a) + '。');

  const ifThen = `只要${humanize(evidence.condition || '前提不逆转')}，上面问的这件事就更有机会往你要的结果走；如果这个条件一直不到位，卦象偏向「再等等」，而不是「一定不行」。`;
  const timing = `留意${humanize(evidence.timingHint || '接下来一两个月')}这段窗口${timeHint !== '未限定具体时限' ? `，正好对照你问的「${timeHint}」` : ''}。这只是更可能起变化的时段，不是定死某一天。`;
  const backgroundNote = background
    ? `你提到的「${background}」是现实条件，卦象替代不了它：判断要以这些信息为准，这里的结论只用来提示节奏和容易忽略的地方。`
    : `如果还有「已经做了什么、对方什么态度、卡在哪一步」这类现实情况，写进上面的问题里，结论会更贴合你的实际。`;

  return {
    echo,
    headline: humanize(headline),
    answer: humanize(answer),
    reasons: reasons.map(humanize),
    nextSteps: nextSteps.map(humanize),
    ifThen: humanize(ifThen),
    timing: humanize(timing),
    backgroundNote,
    methodNote: humanize(methodNote),
  };
}
