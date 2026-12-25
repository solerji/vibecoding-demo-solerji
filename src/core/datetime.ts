import { Lunar, LunarYear, Solar } from 'lunar-javascript';

/** 全站统一日期时间输入格式：YYYY-MM-DD HH:mm（24 小时制） */
export const DATETIME_FORMAT = 'YYYY-MM-DD HH:mm';
export const DATETIME_REGEX = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?$/;

export type CalendarKind = 'solar' | 'lunar';

export interface DateTimeParts {
  year: number;
  month: number;       // 1-12
  day: number;
  hour: number;        // 0-23
  minute: number;      // 0-59
  leapMonth: boolean;
  text: string;        // 规范化的 YYYY-MM-DD HH:mm
}

export type DateTimeCheck =
  | { ok: true; value: DateTimeParts }
  | { ok: false; error: string };

export interface ParseOptions {
  calendar?: CalendarKind;
  requireTime?: boolean;
  minYear?: number;
  maxYear?: number;
  allowLeapMonth?: boolean;
  /** 显式指定是否闰月；不传时若该年该月恰为闰月则自动按闰月处理 */
  leapMonth?: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDateTime(p: {
  year: number; month: number; day: number; hour?: number; minute?: number;
}): string {
  return `${p.year}-${pad2(p.month)}-${pad2(p.day)} ${pad2(p.hour ?? 0)}:${pad2(p.minute ?? 0)}`;
}

export function nowDateTimeText(): string {
  const d = new Date();
  return formatDateTime({
    year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(),
    hour: d.getHours(), minute: d.getMinutes(),
  });
}

/** 严格校验日期时间：禁止 2 位月/日/时/分、非法月份天数、闰年错误、超范围年份与农历闰月错误 */
export function parseDateTime(raw: string, options: ParseOptions = {}): DateTimeCheck {
  const {
    calendar = 'solar',
    requireTime = true,
    minYear = 1900,
    maxYear = 2100,
    allowLeapMonth = calendar === 'lunar',
  } = options;

  const text = raw.trim();
  if (!text) return { ok: false, error: `请输入日期时间，格式：${DATETIME_FORMAT}` };

  const match = DATETIME_REGEX.exec(text);
  if (!match) {
    return { ok: false, error: `格式不正确，请按 ${DATETIME_FORMAT} 输入（如 1996-08-15 09:30，月日时分须两位数）` };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hasTime = match[4] !== undefined;
  const hour = hasTime ? Number(match[4]) : 0;
  const minute = hasTime ? Number(match[5]) : 0;

  if (requireTime && !hasTime) {
    return { ok: false, error: `请补全时间，格式：${DATETIME_FORMAT}` };
  }
  if (year < minYear || year > maxYear) {
    return { ok: false, error: `年份须在 ${minYear}–${maxYear} 之间` };
  }
  if (month < 1 || month > 12) {
    return { ok: false, error: '月份须为 01–12' };
  }
  if (day < 1 || day > 31) {
    return { ok: false, error: '日期须为 01–31' };
  }
  if (hour > 23 || minute > 59) {
    return { ok: false, error: '时间须在 00:00–23:59 之间（24 小时制）' };
  }

  let leapMonth = false;
  if (calendar === 'solar') {
    const probe = new Date(Date.UTC(year, month - 1, day));
    if (probe.getUTCFullYear() !== year || probe.getUTCMonth() + 1 !== month || probe.getUTCDate() !== day) {
      return { ok: false, error: `公历 ${year}-${pad2(month)}-${pad2(day)} 不存在，请检查月份天数与闰年` };
    }
    try {
      Solar.fromYmdHms(year, month, day, hour, minute, 0);
    } catch {
      return { ok: false, error: '该公历日期超出可计算范围，请重新输入' };
    }
  } else {
    const leapMonthOfYear = LunarYear.fromYear(year).getLeapMonth();
    if (options.leapMonth !== undefined) {
      leapMonth = options.leapMonth;
      if (leapMonth && leapMonthOfYear !== month) {
        return { ok: false, error: `农历 ${year} 年没有闰 ${month} 月，请取消「闰月」或更改月份` };
      }
    } else {
      leapMonth = allowLeapMonth && leapMonthOfYear > 0 && month === leapMonthOfYear;
    }
    try {
      Lunar.fromYmdHms(year, leapMonth ? -month : month, day, hour, minute, 0).getSolar();
    } catch {
      return { ok: false, error: `农历 ${year}年${leapMonth ? '闰' : ''}${month}月${day}日 不存在（农历月仅 29 或 30 天），请核对` };
    }
  }

  return {
    ok: true,
    value: {
      year, month, day, hour, minute, leapMonth,
      text: formatDateTime({ year, month, day, hour, minute }),
    },
  };
}

/** 将合法日期时间转为农历信息（月为带符号数：负数表示闰月） */
export function toLunarInfo(parts: DateTimeParts) {
  const lunar = Lunar.fromYmdHms(
    parts.year, parts.leapMonth ? -parts.month : parts.month,
    parts.day, parts.hour, parts.minute, 0,
  );
  return {
    lunarYear: lunar.getYear(),
    lunarMonth: Math.abs(lunar.getMonth()),
    lunarDay: lunar.getDay(),
    leapMonth: lunar.getMonth() < 0,
    timeZhi: lunar.getTimeZhi(),
    yearZhi: lunar.getYearZhi(),
    lunarText: `${lunar.getYearInChinese()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}${lunar.getTimeZhi()}时`,
  };
}

/** 当前时刻对应的农历日期时间文本（YYYY-MM-DD HH:mm，可直接填入农历输入框） */
export function currentLunarDateTimeText(): string {
  const now = new Date();
  const l = Solar.fromDate(now).getLunar();
  return formatDateTime({
    year: l.getYear(), month: Math.abs(l.getMonth()), day: l.getDay(),
    hour: now.getHours(), minute: now.getMinutes(),
  });
}

/** 当前时刻的农历信息 */
export function currentLunarInfo() {
  const l = Solar.fromDate(new Date()).getLunar();
  return {
    lunarYear: l.getYear(),
    lunarMonth: Math.abs(l.getMonth()),
    lunarDay: l.getDay(),
    leapMonth: l.getMonth() < 0,
    timeZhi: l.getTimeZhi(),
    yearZhi: l.getYearZhi(),
    lunarText: `${l.getYearInChinese()}年${l.getMonthInChinese()}月${l.getDayInChinese()}${l.getTimeZhi()}时`,
  };
}
