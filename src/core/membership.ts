export type PlanId = 'trial' | 'month' | 'quarter' | 'year';

export interface VipPlan {
  id: PlanId;
  name: string;
  price: string;
  days: number;
  tag?: string;
  desc: string;
}

export interface MembershipState {
  active: boolean;
  plan: PlanId | null;
  activatedAt: string | null;
  expiresAt: string | null;
  codeUsed: string | null;
  label?: string | null;
}

export const VIP_PLANS: VipPlan[] = [
  { id: 'trial', name: '体验会员', price: '免费体验', days: 7, tag: '兑换码', desc: '7 天深度解牌不限次，解锁全部会员牌阵' },
  { id: 'month', name: '月度会员', price: '¥29 / 月', days: 30, desc: '全牌阵无限深度解牌、相邻牌连读与行动清单' },
  { id: 'quarter', name: '季度会员', price: '¥78 / 季', days: 90, tag: '推荐', desc: '折合 ¥26 / 月，适合持续探索与复盘' },
  { id: 'year', name: '年度会员', price: '¥288 / 年', days: 365, tag: '最划算', desc: '折合 ¥24 / 月，全年不限次深度解牌' },
];

/** 内置演示与自用测试兑换码；正式上线时可通过 VITE_VIP_CODES 环境变量或云端校验替换 */
const BUILTIN_CODES: Record<string, { plan: PlanId; days: number; label: string }> = {
  'ZHOUYI7DAY': { plan: 'trial', days: 7, label: '7 天体验会员' },
  'TAROTMONTH': { plan: 'month', days: 30, label: '月度会员' },
  'TAROTYEAR': { plan: 'year', days: 365, label: '年度会员' },
  // 自用高级测试码：不限次深度解牌 + 全部会员专享牌阵
  'PROHE6D4XV7': { plan: 'year', days: 365, label: '高级年度会员（测试）' },
  'MASTERYLVB48LX': { plan: 'year', days: 3650, label: '高级尊享会员（测试）' },
};

const STATE_KEY = 'zhouyi_membership_v1';
const QUOTA_KEY = 'zhouyi_deep_quota_v1';
export const FREE_DEEP_QUOTA_PER_DAY = 1;

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseExtraCodes(): Record<string, { plan: PlanId; days: number; label: string }> {
  try {
    const raw = import.meta.env.VITE_VIP_CODES as string | undefined;
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, { plan: PlanId; days: number; label: string }>;
  } catch { return {}; }
}

export function normalizeCode(code: string): string {
  return code.trim().toUpperCase().replace(/[\s-]/g, '');
}

export function getMembership(): MembershipState {
  let state: MembershipState = { active: false, plan: null, activatedAt: null, expiresAt: null, codeUsed: null, label: null };
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) state = { ...state, ...JSON.parse(raw) };
  } catch { /* ignore corrupted storage */ }
  if (state.active && state.expiresAt && new Date(state.expiresAt).getTime() <= Date.now()) {
    state = { ...state, active: false };
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  }
  return state;
}

export function getDaysLeft(state: MembershipState = getMembership()): number {
  if (!state.active || !state.expiresAt) return 0;
  return Math.max(0, Math.ceil((new Date(state.expiresAt).getTime() - Date.now()) / 86400000));
}

export function activateByCode(code: string): { ok: boolean; message: string; state?: MembershipState } {
  const key = normalizeCode(code);
  if (!key) return { ok: false, message: '请输入兑换码' };
  const table = { ...BUILTIN_CODES, ...parseExtraCodes() };
  const entry = table[key];
  if (!entry) return { ok: false, message: '兑换码无效，请核对后重试或联系客服获取' };

  const current = getMembership();
  // 续费：在现有有效期内叠加天数
  const base = current.active && current.expiresAt && new Date(current.expiresAt).getTime() > Date.now()
    ? new Date(current.expiresAt).getTime()
    : Date.now();
  const expiresAt = new Date(base + entry.days * 86400000).toISOString();
  const state: MembershipState = {
    active: true,
    plan: entry.plan,
    activatedAt: new Date().toISOString(),
    expiresAt,
    codeUsed: key,
    label: entry.label,
  };
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
  return { ok: true, message: `开通成功：${entry.label}（有效期至 ${expiresAt.slice(0, 10)}）`, state };
}

export function deactivateMembership(): void {
  localStorage.removeItem(STATE_KEY);
}

export interface DeepReadQuota {
  isVip: boolean;
  remaining: number;
  today: string;
  daysLeft: number;
}

export function getDeepReadQuota(): DeepReadQuota {
  const state = getMembership();
  const isVip = state.active;
  let used = 0;
  try {
    const raw = localStorage.getItem(QUOTA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { date: string; used: number };
      if (parsed.date === todayKey()) used = parsed.used || 0;
    }
  } catch { /* ignore */ }
  return {
    isVip,
    remaining: isVip ? Infinity : Math.max(0, FREE_DEEP_QUOTA_PER_DAY - used),
    today: todayKey(),
    daysLeft: getDaysLeft(state),
  };
}

export function consumeDeepRead(): { allowed: boolean; message: string } {
  const state = getMembership();
  if (state.active) return { allowed: true, message: '' };
  const quota = getDeepReadQuota();
  if (quota.remaining <= 0) {
    return { allowed: false, message: '今日免费深度解牌次数已用完，开通会员可不限次解牌' };
  }
  localStorage.setItem(QUOTA_KEY, JSON.stringify({ date: todayKey(), used: FREE_DEEP_QUOTA_PER_DAY - quota.remaining + 1 }));
  return { allowed: true, message: '' };
}

export const CONTACT_WECHAT = (import.meta.env.VITE_CONTACT_WECHAT as string | undefined) || 'solerji';
export const PAYMENT_API_BASE = (import.meta.env.VITE_VIP_API_BASE as string | undefined) || '';
