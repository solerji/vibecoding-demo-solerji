/** 问题方向识别与分类占断知识库（依据六爻纳甲「按事取用神」通则） */

export type QuestionCategory =
  | 'love' | 'career' | 'wealth' | 'study' | 'family' | 'health'
  | 'travel' | 'lost' | 'legal' | 'cooperation' | 'decision' | 'general';

export type LiuQin = '妻财' | '官鬼' | '父母' | '子孙' | '兄弟' | '世爻';

export interface DirectionProfile {
  id: QuestionCategory;
  label: string;
  icon: string;
  yongShen: LiuQin;
  yongReason: string;
  secondary: string;
  keywords: string[];
  focus: string;
  strongVerdict: string;
  weakVerdict: string;
  pitfalls: string[];
  actions: string[];
  tarotFocus: string;
  lenormandFocus: string;
}

export const DIRECTIONS: Record<QuestionCategory, DirectionProfile> = {
  love: {
    id: 'love', label: '感情婚姻', icon: '♥', yongShen: '妻财',
    yongReason: '传统以妻财爻为感情用神（男测配偶/女友，女测以官鬼为对象），并参应爻与世应关系',
    secondary: '官鬼爻、应爻',
    keywords: ['感情', '恋爱', '对象', '分手', '复合', '结婚', '婚姻', '离婚', '表白', '暗恋', '前任', '伴侣', '感情运', '桃花', '相亲', '异地', '他/她', '对方'],
    focus: '先看世应定主客互动，再看用神旺衰与动变，辨明是主动靠近、被动牵制还是反复拉扯；忌单凭卦名吉凶断缘分',
    strongVerdict: '关系基础有气，互动具备推进条件，宜把握当下窗口明确表达',
    weakVerdict: '用神受制或世应相背，当前更宜先稳住边界、厘清预期，不宜强行推进',
    pitfalls: ['把「财爻旺」直接等同于感情顺利', '忽略应爻所代表的对方立场', '合中带冲、动而回头克时误判为稳定'],
    actions: ['先把双方期待与边界说清，避免靠猜测推进', '观察对方是否有对等投入，而非单方面加码', '涉及复合或承诺，以一次具体沟通验证，不反复试探'],
    tarotFocus: '重点看正逆位与相邻牌的情感走向，区分「内心感受」与「现实行动」',
    lenormandFocus: '重点连读心、戒指、骑士、云、百合等牌，判断关系温度与实际承诺',
  },
  career: {
    id: 'career', label: '事业求职', icon: '✦', yongShen: '官鬼',
    yongReason: '功名、职位、上级与压力皆取官鬼爻为用神，兼看父母爻（文书合同）与世爻',
    secondary: '父母爻、世爻',
    keywords: ['工作', '事业', '面试', 'offer', '入职', '升职', '加薪', '跳槽', '辞职', '转岗', '求职', '岗位', '老板', '领导', '上司', '创业', '项目', '晋升', '考核', '录用'],
    focus: '官鬼为用看旺衰与动变，父母爻看合同文书是否落地，世爻看自身承受力；世应关系显示与用人单位/团队的契合度',
    strongVerdict: '职位与资源条件具备，主动推进并备齐材料，成功率偏高',
    weakVerdict: '用神受克或文书未实，宜先补齐资质、蓄力等待，不宜仓促拍板',
    pitfalls: ['见官鬼旺就断升职，忽视是否持世、是否被合住', '跳过父母爻不看合同与手续', '把「官鬼」一律当凶神'],
    actions: ['把岗位职责、汇报线与考核标准写清再决定', '同步准备可交付成果与备选方案', '涉及跳槽或签约，逐条核对条款与试用期条件'],
    tarotFocus: '看现状、阻碍与结果位，重点区分「能力匹配」与「环境支持」',
    lenormandFocus: '连读官帽类（戒指/锚/书/山）与行动类（骑士/船/钥匙）牌，判断推进节奏',
  },
  wealth: {
    id: 'wealth', label: '财运投资', icon: '◈', yongShen: '妻财',
    yongReason: '钱财、收益、回款取妻财爻为用神；子孙爻为财源（生财），兄弟爻为竞争与耗财',
    secondary: '子孙爻、兄弟爻',
    keywords: ['财', '钱', '投资', '收益', '回款', '借钱', '欠钱', '生意', '利润', '订单', '报价', '买房', '买车', '理财', '股票', '基金', '分红', '收入', '赚', '亏', '货款'],
    focus: '财爻旺衰定财力，子孙爻定财源是否可持续，兄弟爻动则防竞争与破耗；财爻生世为得财，兄爻克财需防分薄',
    strongVerdict: '财爻有气且财源可续，可按既定节奏推进，注意落袋为安',
    weakVerdict: '财弱或兄弟持世，宜保守现金流、暂缓大额投入与外借',
    pitfalls: ['财爻旺就当作「稳赚」，不看是否空破或回头克', '忽略子孙爻（财源）与兄弟爻（耗财）', '把占断当作投资建议'],
    actions: ['先明确金额、期限与回款节点，形成书面约定', '大额资金分批投入，预留流动性', '涉及借贷与投资，以合同、尽调与专业意见为准'],
    tarotFocus: '看资源位与风险位，区分「机会出现」与「实际兑现」',
    lenormandFocus: '连读鱼、钥匙、戒指、老鼠、云等牌，判断资金流动与隐性损耗',
  },
  study: {
    id: 'study', label: '学业考试', icon: '✎', yongShen: '父母',
    yongReason: '文书、学业、证书、考试取父母爻为用神；子孙爻为才思，官鬼为压力与功名',
    secondary: '子孙爻、官鬼爻',
    keywords: ['考试', '学业', '考研', '考公', '上岸', '录取', '成绩', '论文', '毕业', '证书', '留学', '复习', '面试笔试', '学校', '专业'],
    focus: '父母爻旺相得生主文书有利，子孙爻旺主发挥稳定；官鬼过旺常见为压力而非结果，需结合世爻定承受力',
    strongVerdict: '文书与发挥条件俱备，按计划推进有望达成目标',
    weakVerdict: '用神受制或压力过旺，宜调整复习节奏与预期，避免临场失序',
    pitfalls: ['把官鬼旺直接断为「必过」', '不看父母爻是否空亡（尚未落实）', '以卦象代替实际备考'],
    actions: ['拆成可检查的复习节点，优先补最薄弱科目', '提前核对报名、材料与时间节点', '考前以作息与模拟为主，不临时大改策略'],
    tarotFocus: '看准备度、干扰位与结果位，关注「可控准备」而非空泛结果',
    lenormandFocus: '连读书、鹳、猫头鹰、山等牌，判断积累进度与突发阻碍',
  },
  family: {
    id: 'family', label: '家宅长辈', icon: '⌂', yongShen: '父母',
    yongReason: '父母、长辈、房屋、家宅与文书皆取父母爻为用神',
    secondary: '世爻、兄弟爻',
    keywords: ['家', '父母', '长辈', '房子', '搬家', '装修', '租房', '买房', '家人', '亲戚', '宅基地', '家宅', '老人', '邻里'],
    focus: '父母爻定家宅根基与长辈状态，世爻定自身位置，二爻为宅爻参看；宜辨明是根基问题还是沟通问题',
    strongVerdict: '家宅根基稳固，长辈缘分有照应，适合稳步安排',
    weakVerdict: '用神受克或宅爻不宁，宜先处理实际居住与沟通问题，不宜急于变动',
    pitfalls: ['把「父母爻」只当亲属看，忽略房屋文书含义', '以六神单条定吉凶'],
    actions: ['把产权、预算与居住需求列成清单', '长辈沟通先听诉求再谈方案', '涉及房产交易以产调与合同为准'],
    tarotFocus: '看根基位与支持位，区分「家庭氛围」与「现实安排」',
    lenormandFocus: '连读房屋、树、百合、鹳等牌，判断稳定度与变化节奏',
  },
  health: {
    id: 'health', label: '健康身心', icon: '✚', yongShen: '世爻',
    yongReason: '自测健康以世爻为用神，官鬼为病灶压力，子孙为解忧与恢复之力',
    secondary: '官鬼爻、子孙爻',
    keywords: ['健康', '身体', '生病', '病', '手术', '恢复', '康复', '失眠', '焦虑', '体检', '疼痛', '症状', '心理'],
    focus: '世爻旺相有气为根本，官鬼不宜旺动克世，子孙爻旺而静主恢复有力；只作状态参考，不作医疗判断',
    strongVerdict: '自身根气尚可，宜规律作息并按医嘱跟进，恢复节奏偏稳',
    weakVerdict: '压力信号偏重，宜尽快做正规检查并减少消耗，勿以占断延误就医',
    pitfalls: ['以卦象替代诊断或用药', '见官鬼即断重疾造成恐慌', '忽略现实症状与病史'],
    actions: ['先安排正规医疗检查，遵医嘱复查', '记录症状、作息与诱因，便于与医生沟通', '暂缓高强度工作与熬夜，保留恢复余量'],
    tarotFocus: '看身心状态位与建议位，仅作情绪与节奏提醒',
    lenormandFocus: '连读树、十字架、云、百合等牌，提示调养与休整节奏',
  },
  travel: {
    id: 'travel', label: '出行迁移', icon: '➤', yongShen: '世爻',
    yongReason: '出行以世爻为行人之本，应爻为目的地与外界环境，父母爻为舟车凭照',
    secondary: '应爻、父母爻',
    keywords: ['出行', '旅行', '出差', '搬家', '迁移', '出国', '旅游', '航班', '路程', '远方', '移居', '签证', '交通'],
    focus: '世应和顺主旅途平顺，父母爻看票务证件，官鬼与白虎类信号提示延误与安全问题',
    strongVerdict: '行路条件较顺，证件与行程落实后可按计划出发',
    weakVerdict: '外界变数偏多，宜预留缓冲时间并备好替代方案',
    pitfalls: ['只看卦名忽视行程细节', '忽略票务、天气与政策等现实条件'],
    actions: ['提前核对证件、票务与目的地要求', '预留中转与改签缓冲', '出发前确认安全与天气信息'],
    tarotFocus: '看启程位与归处位，关注准备与变动',
    lenormandFocus: '连读船、骑士、山、云等牌，判断行程顺滞',
  },
  lost: {
    id: 'lost', label: '失物寻人', icon: '◎', yongShen: '妻财',
    yongReason: '失物以妻财爻为用神（人为用神亦参应爻），内卦动多在主家内，外卦动多在外处',
    secondary: '应爻、世爻',
    keywords: ['丢失', '失物', '找东西', '找不到', '找回', '寻人', '走失', '手机', '钥匙', '钱包', '宠物', '丢东西'],
    focus: '用神安静易寻、空破难寻；结合动爻所在内外卦与用神地支推方位与环境，不妄断具体地点',
    strongVerdict: '用神有气且未受重克，沿常用路线与收纳处仔细查找，找回机会偏高',
    weakVerdict: '用神空破或受克，宜先回溯最后接触场景并留存线索，避免盲目翻找',
    pitfalls: ['把卦象当成定位工具', '忽略最后使用时间等现实线索'],
    actions: ['按「最后见到—最后使用—可能移动」三步回溯', '检查常放处、包袋夹层与途经地点', '涉及证件财物及时挂失与报备'],
    tarotFocus: '看线索位与寻回位，提示搜索方向',
    lenormandFocus: '连读钥匙、房屋、云、老鼠等牌，判断藏匿与找回线索',
  },
  legal: {
    id: 'legal', label: '官司是非', icon: '⚖', yongShen: '官鬼',
    yongReason: '诉讼、纠纷、官方与压力取官鬼爻，我方看世爻、对方看应爻，父母爻为证据文书',
    secondary: '世爻、应爻、父母爻',
    keywords: ['官司', '诉讼', '仲裁', '纠纷', '合同', '违约', '投诉', '举报', '甲方', '乙方', '欠款', '维权', '法律', '交警', '处罚'],
    focus: '世应定主客强弱，父母爻看证据是否齐备，官鬼看程序走向；结论须写成有条件的判断',
    strongVerdict: '我方条件与证据具备，宜按程序推进并保留书面记录',
    weakVerdict: '证据或程序存在缺口，宜先补齐材料、评估和解成本再决定',
    pitfalls: ['只断输赢不看证据', '以情绪代替条款与事实', '以占断替代法律意见'],
    actions: ['按时间线整理合同、聊天与转账凭证', '列明诉求底线与可接受和解区间', '重要争议务必咨询执业律师'],
    tarotFocus: '看双方立场位与证据位，提示沟通与解方',
    lenormandFocus: '连读书、鞭子、云、钥匙等牌，判断信息明朗度与化解点',
  },
  cooperation: {
    id: 'cooperation', label: '合作谈判', icon: '⇄', yongShen: '妻财',
    yongReason: '合作博弈以妻财爻为利益与成交标的，世爻为我方、应爻为对方与合作事项，兼看兄弟（竞争分利）',
    secondary: '世爻、应爻、兄弟',
    keywords: ['合作', '合伙', '谈判', '签约', '甲方', '协议', '加盟', '分成', '投资合作', '对接', '供应商'],
    focus: '世应相生主互动顺、相克主博弈；财爻与兄弟爻显示利益分配与潜在竞争，父母爻看协议落地',
    strongVerdict: '双方基础互补，条件谈清后具备落地空间',
    weakVerdict: '权责或利益分配尚有分歧，宜先明确边界再谈推进',
    pitfalls: ['只看应爻旺衰不看世应关系', '忽略兄弟爻的分利与竞争信号'],
    actions: ['先写清出资、分工、决策权与退出机制', '设置阶段性里程碑与验收标准', '口头共识一律落到书面补充条款'],
    tarotFocus: '看我方位、对方位与结果位，区分「意愿」与「条件」',
    lenormandFocus: '连读戒指、花束、狐狸、山等牌，判断诚意与隐性阻力',
  },
  decision: {
    id: 'decision', label: '抉择取舍', icon: '◇', yongShen: '世爻',
    yongReason: '两难取舍以世爻为核心，应爻代表外部选项，参看动变与用神定哪条路更有承接力',
    secondary: '应爻、动爻',
    keywords: ['该不该', '要不要', '选哪个', '如何取舍', '要不要去', '要不要接', '决定', '选择', '迷茫', '要不要离职', '要不要分手'],
    focus: '先拆成单一可验证的问题，再看世爻与动变指向；不替问卜者做决定，只呈现条件与代价',
    strongVerdict: '条件向自身倾斜，但仍需核对可承受的成本与退出方案',
    weakVerdict: '当前信息或资源未齐，宜先补条件、缓一步再拍板',
    pitfalls: ['一卦问多件事导致用神混杂', '把「倾向」当成「命令」'],
    actions: ['把两个选项的收益、成本与最坏结果各列三条', '设一个可验证的观察节点再复核', '重大决定结合现实条件与专业意见'],
    tarotFocus: '看现状、阻碍与行动建议，重在权衡而非断言',
    lenormandFocus: '连读十字路口类（船/钥匙/山/十字架）判断路径差异',
  },
  general: {
    id: 'general', label: '综合问事', icon: '☯', yongShen: '世爻',
    yongReason: '未指向具体类别时以世爻为我、应爻为事，先参卦辞爻辞与体用生克',
    secondary: '应爻、动爻',
    keywords: [],
    focus: '问题宜进一步具体化（对象、动作、时间范围），方利于定用神与断应期',
    strongVerdict: '整体态势有承接，宜先明确单一目标再稳步推进',
    weakVerdict: '局势尚待厘清，宜收缩范围、静观其变',
    pitfalls: ['问题含糊导致用神不明', '一卦兼问多事'],
    actions: ['把问题改成「某件事在某期限内能否如何」的单一句式', '记录起卦时的实际条件，便于事后复盘', '以具体行动验证卦象提示'],
    tarotFocus: '先明确问题焦点，再按牌阵位置逐项对照',
    lenormandFocus: '先定中心牌，再按相邻连读提炼主线',
  },
};

interface DirectionRule { cat: QuestionCategory; words: string[]; }

const RULES: DirectionRule[] = [
  { cat: 'health', words: ['健康', '身体', '生病', '手术', '康复', '失眠', '焦虑', '体检', '症状', '疼痛', '用药'] },
  { cat: 'lost', words: ['丢失', '失物', '找东西', '找回', '寻人', '走失', '丢东西', '找不到'] },
  { cat: 'legal', words: ['官司', '诉讼', '仲裁', '纠纷', '违约', '投诉', '举报', '维权', '处罚', '交警'] },
  { cat: 'study', words: ['考试', '考研', '考公', '上岸', '录取', '成绩', '论文', '毕业', '证书', '留学', '复习', '学校'] },
  { cat: 'travel', words: ['出行', '旅行', '出差', '搬家', '迁移', '出国', '旅游', '航班', '签证', '移居'] },
  { cat: 'wealth', words: ['投资', '收益', '回款', '合作款', '收回', '借钱', '欠钱', '生意', '利润', '订单', '报价', '理财', '股票', '基金', '分红', '收入', '货款', '赚钱', '亏钱', '财运'] },
  { cat: 'cooperation', words: ['合作', '合伙', '谈判', '签约', '协议', '加盟', '分成', '供应商', '对接'] },
  { cat: 'love', words: ['感情', '恋爱', '对象', '分手', '复合', '结婚', '婚姻', '离婚', '表白', '暗恋', '前任', '伴侣', '桃花', '相亲', '异地恋', '对方', '进一步发展'] },
  { cat: 'career', words: ['工作', '事业', '面试', 'offer', '入职', '升职', '加薪', '跳槽', '辞职', '转岗', '求职', '岗位', '老板', '领导', '晋升', '考核', '创业'] },
  { cat: 'family', words: ['父母', '长辈', '家人', '亲戚', '家宅', '房子', '装修', '租房', '老人', '邻里'] },
  { cat: 'decision', words: ['该不该', '要不要', '选哪个', '如何取舍', '怎么选', '两个选择', '迷茫'] },
];

const TIME_PATTERNS = [
  /(未来|这|本|下|今)?\s*(半|一半|一|二|两|三|四|五|六|七|八|九|十|\d+)?\s*(个?月|周|星期|年|天|季度)内?/,
  /(今年|明年|本月|下周|这周|近期|短期内|年底|上半年|下半年)/,
];

export type AskType = 'can' | 'should' | 'when' | 'how' | 'what' | 'unknown';

const ASK_RULES: Array<[AskType, RegExp, string]> = [
  ['should', /该不该|要不要|值不值|是否应该|该.*还是|选.*还是|要不要|是否要/, '该不该做'],
  ['when', /什么时候|何时|多久|哪天|几月|几号|什么时候能/, '什么时候'],
  ['how', /怎么办|如何|怎样才能|怎么才能|怎样|该怎么|怎么/, '怎么做'],
  ['what', /会怎样|结果如何|走向|结局|发展如何|最后会|后续会/, '会怎样'],
  ['can', /能不能|能否|可以吗|可否|有没有(机会|可能|希望)|会不会|能顺利|能否按时|是否|[吗?？]/, '能不能成'],
];

export interface QuestionAnalysis {
  raw: string;
  profile: DirectionProfile;
  matched: string[];
  timeHint: string;
  isConcrete: boolean;
  suggestion: string;
  /** 用户真正问的那件事（去掉时间词与礼貌语后的短句） */
  subject: string;
  /** 用于结论中的短焦点，避免长句撑破版式 */
  focus: string;
  askType: AskType;
  askLabel: string;
  /** 用户提到的现实背景/条件，如「已经投了简历」「对方一直没给准话」 */
  background: string;
}

/** 从问题里拆出「问的是哪件事」「怎么问的」「已有什么现实条件」 */
function parseSpecifics(text: string, timeHint: string): Pick<QuestionAnalysis, 'subject' | 'focus' | 'askType' | 'askLabel' | 'background'> {
  const clauses = text.split(/[，,。；;！!？?\n]/).map((s) => s.trim()).filter(Boolean);
  const askRe = /能不能|能否|该不该|要不要|什么时候|何时|怎么办|如何|怎样|会怎样|结果如何|有没有|会不会|可以吗|[?？吗]/;
  const main = clauses.find((c) => askRe.test(c)) || [...clauses].sort((a, b) => b.length - a.length)[0] || text;
  const background = clauses
    .filter((c) => c !== main && /已经|已|目前|现在|刚|之前|之前|因为|但是|不过|可是|虽然|对方|老板|客户|领导|上次|一直/.test(c))
    .join('；').slice(0, 60);

  let subject = main
    .replace(/^(请问|想问下|想问|帮我看下|帮我看|帮我算|求测|占问|看看)\s*/, '')
    .replace(/[?？啊呀吧]/g, '')
    .trim();
  if (timeHint !== '未限定具体时限') subject = subject.replace(timeHint, '').trim();
  subject = subject.replace(/^(我|我们|本人)(的)?/, '').trim() || main || '这件事（先写下具体问题）';
  const focus = subject.length > 26 ? subject.slice(0, 25) + '…' : subject;

  let askType: AskType = 'unknown';
  let askLabel = '这件事';
  for (const [type, re, label] of ASK_RULES) {
    if (re.test(text)) { askType = type; askLabel = label; break; }
  }
  return { subject, focus, askType, askLabel, background };
}

export function classifyQuestion(raw: string): QuestionAnalysis {
  const text = raw.trim();
  const lower = text.toLowerCase();
  let best: { cat: QuestionCategory; hits: string[] } = { cat: 'general', hits: [] };
  for (const rule of RULES) {
    const hits = rule.words.filter((w) => lower.includes(w.toLowerCase()));
    if (hits.length > best.hits.length) best = { cat: rule.cat, hits };
  }
  if (best.cat === 'general' && /财|钱/.test(text)) best = { cat: 'wealth', hits: ['财'] };
  if (best.cat === 'general' && /工作|职/.test(text)) best = { cat: 'career', hits: ['职'] };
  const profile = DIRECTIONS[best.cat];
  const timeHint = TIME_PATTERNS.map((p) => text.match(p)?.[0]).filter(Boolean).join('、') || '未限定具体时限';
  const isConcrete = text.length >= 8 && (best.hits.length > 0 || /[?？]/.test(text));
  const suggestion = isConcrete
    ? '问题已经具体到一件事，下面直接按这件事给结论。'
    : '建议把问题写具体一点：说清「哪件事 + 想要什么结果 + 大概多久」，例如「未来三个月这份合作能否签约」，结论会更贴合实际。';
  return { raw: text, profile, matched: best.hits, timeHint, isConcrete, suggestion, ...parseSpecifics(text, timeHint) };
}

export const SAMPLE_QUESTIONS: { cat: QuestionCategory; text: string }[] = [
  { cat: 'career', text: '未来三个月我能不能顺利拿到这个岗位的录用通知？' },
  { cat: 'love', text: '我和对方这半年有没有进一步发展的机会？' },
  { cat: 'wealth', text: '这笔合作款本月内能否按时收回？' },
  { cat: 'decision', text: '近期该不该接受外地的工作机会？' },
  { cat: 'study', text: '这次考试我能否顺利通过？' },
];
