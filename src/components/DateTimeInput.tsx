import React, { useMemo, useState } from 'react';
import {
  DATETIME_FORMAT, nowDateTimeText, parseDateTime,
  type CalendarKind, type DateTimeCheck,
} from '../core/datetime';

interface Props {
  value: string;
  onChange: (text: string, check: DateTimeCheck) => void;
  calendar?: CalendarKind;
  requireTime?: boolean;
  label?: string;
  showLeapToggle?: boolean;
  leapMonth?: boolean;
  onLeapMonthChange?: (leap: boolean) => void;
  hint?: string;
}

export const DateTimeInput: React.FC<Props> = ({
  value, onChange, calendar = 'solar', requireTime = true,
  label = '日期时间', showLeapToggle = false, leapMonth = false,
  onLeapMonthChange, hint,
}) => {
  const [touched, setTouched] = useState(false);
  const check = useMemo(() => parseDateTime(value, {
    calendar, requireTime, leapMonth: calendar === 'lunar' && showLeapToggle ? leapMonth : undefined,
  }), [value, calendar, requireTime, showLeapToggle, leapMonth]);

  const handleText = (text: string) => {
    setTouched(true);
    onChange(text, parseDateTime(text, {
      calendar, requireTime, leapMonth: calendar === 'lunar' && showLeapToggle ? leapMonth : undefined,
    }));
  };

  const fillNow = () => {
    handleText(nowDateTimeText());
  };

  return (
    <div className="field">
      <span>{label} <em className="format-hint">{DATETIME_FORMAT}</em></span>
      <div className="datetime-row">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          maxLength={16}
          className={`datetime-input ${touched && !check.ok ? 'invalid' : ''} ${check.ok ? 'valid' : ''}`}
          placeholder={DATETIME_FORMAT}
          value={value}
          onChange={(e) => handleText(e.target.value)}
          onBlur={() => setTouched(true)}
          aria-label={`${label}，格式 ${DATETIME_FORMAT}`}
        />
        <button type="button" className="btn tiny ghost" onClick={fillNow}>现在</button>
      </div>
      {showLeapToggle && calendar === 'lunar' && (
        <label className="leap-check">
          <input type="checkbox" checked={leapMonth} onChange={(e) => {
            const next = e.target.checked;
            onLeapMonthChange?.(next);
            const nextCheck = parseDateTime(value, { calendar, requireTime, leapMonth: next });
            setTouched(true);
            onChange(value, nextCheck);
          }} />
          <span>闰月（仅当年确为该月闰月时有效）</span>
        </label>
      )}
      {touched && !check.ok
        ? <p className="field-error">{check.error}</p>
        : <p className="field-help">{hint || `请按 ${DATETIME_FORMAT} 严格输入，例如 1996-08-15 09:30（24 小时制）`}</p>}
    </div>
  );
};
