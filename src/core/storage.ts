export interface DivinationRecord {
  id: string;
  type: 'bazi' | 'xiaoliuren' | 'meihua' | 'yijing' | 'tarot' | 'pro';
  title: string;
  createdAt: string;
  payload: unknown;
}

export interface BaziProfile {
  id: string;
  name: string;
  input: {
    year: number; month: number; day: number; hour: number; minute?: number;
    gender: 'male' | 'female'; calendar?: 'solar' | 'lunar'; leapMonth?: boolean;
  };
  createdAt: string;
}

const RECORDS_KEY = 'zhouyi_records_v1';
const PROFILES_KEY = 'zhouyi_profiles_v1';

export function loadRecords(): DivinationRecord[] {
  try {
    return JSON.parse(localStorage.getItem(RECORDS_KEY) || '[]');
  } catch { return []; }
}

export function saveRecord(record: Omit<DivinationRecord, 'id' | 'createdAt'>): DivinationRecord {
  const item: DivinationRecord = {
    ...record,
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
  };
  const list = [item, ...loadRecords()].slice(0, 100);
  localStorage.setItem(RECORDS_KEY, JSON.stringify(list));
  return item;
}

export function deleteRecord(id: string): DivinationRecord[] {
  const list = loadRecords().filter((r) => r.id !== id);
  localStorage.setItem(RECORDS_KEY, JSON.stringify(list));
  return list;
}

export function clearRecords(): void {
  localStorage.removeItem(RECORDS_KEY);
}

export function loadProfiles(): BaziProfile[] {
  try {
    return JSON.parse(localStorage.getItem(PROFILES_KEY) || '[]');
  } catch { return []; }
}

export function saveProfile(profile: Omit<BaziProfile, 'id' | 'createdAt'>): BaziProfile {
  const item: BaziProfile = {
    ...profile,
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
  };
  const list = [item, ...loadProfiles()].slice(0, 50);
  localStorage.setItem(PROFILES_KEY, JSON.stringify(list));
  return item;
}

export function deleteProfile(id: string): BaziProfile[] {
  const list = loadProfiles().filter((p) => p.id !== id);
  localStorage.setItem(PROFILES_KEY, JSON.stringify(list));
  return list;
}
