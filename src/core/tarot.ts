import {
  WAITE_DECK, LENORMAND_DECK,
  type TarotDeck, type WaiteCard, type LenormandCard,
} from '../data/tarot';

export type SpreadId = 'single' | 'three' | 'five' | 'celtic' | 'grid';

export interface SpreadDef {
  id: SpreadId;
  deck: TarotDeck;
  name: string;
  count: number;
  positions: string[];
  desc: string;
  memberOnly?: boolean;
}

export const SPREADS: SpreadDef[] = [
  { id: 'single', deck: 'waite', name: '单张指引', count: 1, positions: ['当下指引'], desc: '一牌定心，快速获得今日或当下最需要注意的讯息。' },
  { id: 'three', deck: 'waite', name: '三张牌阵', count: 3, positions: ['过去 · 因', '现在 · 境', '未来 · 果'], desc: '经典时间之流，看清来处、当下与走向。' },
  { id: 'five', deck: 'waite', name: '五张十字', count: 5, positions: ['现状核心', '阻碍 / 挑战', '根源 / 潜因', '行动建议', '可能结果'], desc: '兼顾阻力与解法，适合具体问题。' },
  { id: 'celtic', deck: 'waite', name: '凯尔特十字（精简）', count: 10, positions: ['现状核心', '横亘的挑战', '潜意识根源', '过去基础', '当下意识', '近未来', '自我态度', '外部环境', '希望与恐惧', '最终走向'], desc: '韦特体系最完整的十牌阵，会员专享。', memberOnly: true },
  { id: 'single', deck: 'lenormand', name: '单张速断', count: 1, positions: ['今日一象'], desc: '以一枚日常象征，快速点出关键。' },
  { id: 'three', deck: 'lenormand', name: '三张线', count: 3, positions: ['起因', '过程', '结果'], desc: '雷诺曼最经典的线性读法，重在牌与牌的连读。' },
  { id: 'five', deck: 'lenormand', name: '五张十字', count: 5, positions: ['中心主题', '左侧 · 已过', '右侧 · 将至', '上方 · 助力', '下方 · 根基'], desc: '围绕中心牌展开的事实脉络与周边影响。' },
  { id: 'grid', deck: 'lenormand', name: '三行九宫', count: 9, positions: ['第一行 · 1', '第一行 · 2', '第一行 · 3', '第二行 · 1', '第二行 · 2', '第二行 · 3', '第三行 · 1', '第三行 · 2', '第三行 · 3'], desc: '九张牌铺开全局，横读主题、竖读脉络，会员专享。', memberOnly: true },
];

export function getSpread(deck: TarotDeck, id: SpreadId): SpreadDef {
  return SPREADS.find((s) => s.deck === deck && s.id === id) || SPREADS.find((s) => s.deck === deck)!;
}

/** 无偏随机整数 1..max（Web Crypto 优先） */
function secureRandomInt(max: number): number {
  if (max <= 0) return 1;
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  for (let i = 0; i < 64; i++) {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(buf);
    else buf[0] = Math.floor(Math.random() * 0x100000000);
    if (buf[0] < limit) return (buf[0] % max) + 1;
  }
  return (Math.floor(Math.random() * max) % max) + 1;
}

function shuffledIds(maxId: number): number[] {
  const arr = Array.from({ length: maxId }, (_, i) => i + 1);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1) - 1;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface DrawnCard {
  slot: number;
  position: string;
  cardId: number;     // 韦特 0-77；雷诺曼 1-36
  reversed: boolean;  // 雷诺曼恒为 false
}

export interface TarotReading {
  deck: TarotDeck;
  spread: SpreadDef;
  question: string;
  drawn: DrawnCard[];
  basicLines: string[];
  deepLines: string[];
  overall: string;
  createdAt: string;
}

export function drawReading(deck: TarotDeck, spread: SpreadDef, question: string, allowReversed = true): Omit<TarotReading, 'basicLines' | 'deepLines' | 'overall'> {
  const pool = deck === 'waite' ? shuffledIds(WAITE_DECK.length).map((n) => n - 1) : shuffledIds(LENORMAND_DECK.length);
  const drawn: DrawnCard[] = [];
  for (let i = 0; i < spread.count; i++) {
    drawn.push({
      slot: i + 1,
      position: spread.positions[i] || `第 ${i + 1} 位`,
      cardId: pool[i],
      reversed: deck === 'waite' && allowReversed && secureRandomInt(100) <= 42,
    });
  }
  return { deck, spread, question: question.trim(), drawn, createdAt: new Date().toLocaleString('zh-CN', { hour12: false }) };
}

export function getWaiteCard(id: number): WaiteCard {
  return WAITE_DECK[id] || WAITE_DECK[0];
}
export function getLenormandCard(id: number): LenormandCard {
  return LENORMAND_DECK.find((c) => c.id === id) || LENORMAND_DECK[0];
}

/** 雷诺曼相邻牌组合速查（未命中时用关键词自然拼接） */
const PAIR_COMBOS: Record<string, string> = {
  '骑士+心': '带着情感的消息或主动靠近',
  '骑士+信': '即将收到确切消息',
  '心+戒指': '感情承诺或关系确认',
  '戒指+锚': '长期稳定的绑定关系',
  '太阳+幸运草': '明朗而轻快的幸运窗口',
  '云+书': '信息尚未公开，需进一步查证',
  '蛇+狐狸': '关系与谈判中需格外留意识别绕弯',
  '山+十字架': '现实阻碍叠加责任压力，宜分步减负',
  '船+鱼': '跨区域的资源与财路流动',
  '钥匙+信': '关键文件或答案即将明确',
  '花束+心': '善意、欣赏与情感升温',
  '老鼠+镰刀': '及时果断止损，避免持续消耗',
};

/** 去掉句尾重复标点，供多条建议拼接使用 */
function tidy(s: string): string {
  return s.replace(/[。；;，,\s]+$/, '');
}

function lenormandPair(a: LenormandCard, b: LenormandCard): string {
  const key = `${a.name}+${b.name}`;
  if (PAIR_COMBOS[key]) return `${a.name} × ${b.name}：${tidy(PAIR_COMBOS[key])}。`;
  return `${a.name} × ${b.name}：${a.keywords.slice(0, 2).join('、')}叠加${b.keywords.slice(0, 2).join('、')}，${tidy(a.advice)}。`;
}

/** 三张竖向连读：用于雷诺曼九宫的列脉络 */
function lenormandTriple(a: LenormandCard, b: LenormandCard, c: LenormandCard): string {
  const kw = (x: LenormandCard) => x.keywords.slice(0, 2).join('、');
  const lead = (x: LenormandCard) => tidy(x.advice.split(/[，,]/)[0]);
  return `${a.name} → ${b.name} → ${c.name}：由${kw(a)}经${kw(b)}走向${kw(c)}，起手${lead(a)}，落点${lead(c)}。`;
}

/** 生成免费基础解读与会员深度解牌 */
export function interpretReading(reading: Omit<TarotReading, 'basicLines' | 'deepLines' | 'overall'>): TarotReading {
  const { deck, spread, drawn, question } = reading;
  const basicLines: string[] = [];
  const deepLines: string[] = [];

  if (deck === 'waite') {
    const elements: Record<string, number> = { 火: 0, 水: 0, 风: 0, 土: 0 };
    let majors = 0;
    let reversals = 0;

    for (const d of drawn) {
      const card = getWaiteCard(d.cardId);
      elements[card.element] = (elements[card.element] || 0) + 1;
      if (card.arcana === 'major') majors++;
      if (d.reversed) reversals++;
      const kw = (d.reversed ? card.reversed : card.upright).slice(0, 3).join(' · ');
      basicLines.push(`${d.position}｜${card.name}${d.reversed ? '（逆位）' : '（正位）'}：${kw}。${d.reversed ? card.meaningReversed : card.meaningUpright}`);
      deepLines.push(
        `【${d.position}】${card.name} · ${card.en}${d.reversed ? '（逆位）' : '（正位）'}，${card.element}元素 / ${card.astrology}。\n` +
        `牌义：${d.reversed ? card.meaningReversed : card.meaningUpright}\n` +
        `感情：${card.love}｜事业：${card.career}\n` +
        `行动建议：${card.advice}`,
      );
    }

    const dominant = Object.entries(elements).sort((a, b) => b[1] - a[1])[0];
    const elementNote = dominant[1] > 0
      ? `牌阵以「${dominant[0]}元素」为主（${Object.entries(elements).filter(([, n]) => n > 0).map(([k, n]) => `${k}${n}`).join('、')}）：${{
          火: '行动力与热情是主线，宜主动推进但防急躁。',
          水: '情绪与关系感知是主线，宜照顾感受并分辨事实。',
          风: '沟通与判断是主线，宜把信息摊开、明确表达。',
          土: '现实与资源是主线，宜稳扎稳打、重视落地。',
        }[dominant[0]]}`
      : '';
    const majorNote = majors >= Math.max(2, Math.ceil(drawn.length / 2))
      ? `大阿卡纳占 ${majors} 张，说明此事牵涉较深层的阶段课题，而非一时得失。`
      : `大阿卡纳 ${majors} 张，整体更偏向具体可调整的日常行动。`;
    const reversalNote = reversals > 0 ? `其中 ${reversals} 张逆位，提示向内校准与放慢节奏的环节。` : '全为正位，能量流向相对顺畅。';
    const first = getWaiteCard(drawn[0].cardId);
    const last = getWaiteCard(drawn[drawn.length - 1].cardId);
    const firstKw = drawn[0].reversed ? first.reversed[0] : first.upright[0];
    const lastKw = drawn[drawn.length - 1].reversed ? last.reversed[0] : last.upright[0];
    const arc = drawn.length > 1
      ? `牌阵由「${first.name}」起、以「${last.name}」收束：${firstKw} 是起点，最终落向 ${lastKw}。`
      : '';
    deepLines.push(`【全局综合】${elementNote} ${majorNote} ${reversalNote} ${arc}`.replace(/\s+/g, ' ').trim());
    deepLines.push(`【行动清单】${drawn.slice(0, 3).map((d) => `${d.position}：${tidy(getWaiteCard(d.cardId).advice)}`).join('；')}。`);
  } else {
    const cards = drawn.map((d) => ({ d, card: getLenormandCard(d.cardId) }));
    let light = 0, shadow = 0;
    for (const { d, card } of cards) {
      if (card.polarity === 'light') light++;
      if (card.polarity === 'shadow') shadow++;
      basicLines.push(`${card.symbol} ${d.position}｜${card.name}（${card.en}）：${card.keywords.join(' · ')}。${card.meaning}`);
      deepLines.push(
        `【${d.position}】${card.symbol} ${card.name} · ${card.en}（${{ light: '正面', neutral: '中性', shadow: '需留意' }[card.polarity]}）\n` +
        `核心：${card.meaning}\n感情：${card.love}｜事业：${card.career}\n建议：${card.advice}`,
      );
    }
    const isGrid = spread.id === 'grid' && cards.length === 9;
    for (let i = 0; i < cards.length - 1; i++) {
      // 九宫按行横读，不跨行相连
      if (isGrid && i % 3 === 2) continue;
      deepLines.push(`【${isGrid ? '行内连读' : '相邻连读'}】${lenormandPair(cards[i].card, cards[i + 1].card)}`);
    }
    if (isGrid) {
      for (let col = 0; col < 3; col++) {
        deepLines.push(`【竖读脉络 · 第${col + 1}列】${lenormandTriple(cards[col].card, cards[col + 3].card, cards[col + 6].card)}`);
      }
    }
    const tone = shadow > light ? '阴影牌偏多，宜先处理阻碍与消耗，再谈推进。'
      : light > shadow ? '明亮牌占优，整体氛围顺遂，适合顺势而为。'
      : '明暗相当，结果取决于你下一步的具体选择。';
    const focus = isGrid
      ? '建议以中心牌「' + cards[4].card.name + '」为轴，结合三行主题与三列脉络综合判断。'
      : `建议优先关注「${cards[0].card.name}」与「${cards[cards.length - 1].card.name}」之间的脉络。`;
    deepLines.push(`【全局综合】正面 ${light} 张、需留意 ${shadow} 张。${tone} ${focus}`);
    deepLines.push(`【行动清单】${cards.slice(0, 3).map(({ card }) => `${card.name}：${tidy(card.advice)}`).join('；')}。`);
  }

  const qPrefix = question ? `针对「${question}」，` : '';
  const overall = deck === 'waite'
    ? `${qPrefix}${spread.name}的核心牌为「${getWaiteCard(drawn[0].cardId).name}」，${getWaiteCard(drawn[0].cardId).advice} 完整脉络与行动建议请解锁会员深度解牌查看。`
    : `${qPrefix}${spread.name}以「${getLenormandCard(drawn[0].cardId).name}」开篇，${getLenormandCard(drawn[0].cardId).advice} 相邻牌连读与全面脉络请解锁会员深度解牌查看。`;

  return { ...reading, basicLines, deepLines, overall };
}
