import React, { useMemo, useState } from 'react';
import { calculateBazi, SHICHEN_OPTIONS, type BaziInput, type BaziResult } from '../core/bazi';
import { SHISHEN_DESC, WUXING_COLOR, type WuXing } from '../data/bazi';
import { createBaziReading } from '../core/proReading';
import { formatDateTime, parseDateTime, type CalendarKind, type DateTimeCheck } from '../core/datetime';
import { DateTimeInput } from './DateTimeInput';
import { ProInterpretation } from './ProInterpretation';
import { saveRecord, saveProfile } from '../core/storage';

const WUXING_ORDER: WuXing[] = ['木', '火', '土', '金', '水'];
const DEFAULT_INPUT: BaziInput = {
  year: 1996, month: 8, day: 15, hour: 9, minute: 30,
  gender: 'male', calendar: 'solar', leapMonth: false,
};

interface Props {
  initialInput?: BaziInput;
  onSaved?: () => void;
  onOpenVip: () => void;
  membershipVersion: number;
}

export const BaziPanel: React.FC<Props> = ({ initialInput, onSaved, onOpenVip, membershipVersion }) => {
  const init = initialInput || DEFAULT_INPUT;
  const [calendar, setCalendar] = useState<CalendarKind>(init.calendar || 'solar');
  const [leapMonth, setLeapMonth] = useState(!!init.leapMonth);
  const [gender, setGender] = useState<'male' | 'female'>(init.gender);
  const [dtText, setDtText] = useState(() => formatDateTime(init));
  const [dtCheck, setDtCheck] = useState<DateTimeCheck>(() =>
    parseDateTime(formatDateTime(init), { calendar: init.calendar || 'solar', leapMonth: !!init.leapMonth }));
  const [name, setName] = useState('');
  const [result, setResult] = useState<BaziResult | null>(() => calculateBazi(init));
  const [question, setQuestion] = useState('');
  const [castSeq, setCastSeq] = useState(0);

  const reading = useMemo(
    () => result ? createBaziReading(question, result) : null,
    [result, question],
  );

  const buildInput = (): BaziInput | null => {
    if (!dtCheck.ok) return null;
    const v = dtCheck.value;
    return {
      year: v.year, month: v.month, day: v.day, hour: v.hour, minute: v.minute,
      calendar, leapMonth: calendar === 'lunar' ? leapMonth : false, gender,
    };
  };

  const handleDateTime = (text: string, check: DateTimeCheck) => {
    setDtText(text);
    setDtCheck(check);
  };

  const switchCalendar = (next: CalendarKind) => {
    setCalendar(next);
    const nextLeap = next === 'lunar' ? leapMonth : false;
    if (next !== 'lunar') setLeapMonth(false);
    setDtCheck(parseDateTime(dtText, { calendar: next, leapMonth: next === 'lunar' ? nextLeap : undefined }));
  };

  const switchLeap = (next: boolean) => {
    setLeapMonth(next);
    setDtCheck(parseDateTime(dtText, { calendar, leapMonth: next }));
  };

  const pickShichen = (hour: number) => {
    const datePart = dtText.slice(0, 10);
    const text = `${datePart} ${String(hour).padStart(2, '0')}:30`;
    handleDateTime(text, parseDateTime(text, { calendar, leapMonth: calendar === 'lunar' ? leapMonth : undefined }));
  };

  const run = () => {
    const input = buildInput();
    if (!input) return;
    try {
      setResult(calculateBazi(input));
      setCastSeq((s) => s + 1);
    } catch (e) {
      alert(e instanceof Error ? e.message : '日期无效，请检查出生日期（农历需注意闰月与日期范围）');
    }
  };

  const save = () => {
    const input = buildInput();
    if (!input || !result) return;
    const label = `${input.year}-${String(input.month).padStart(2, '0')}-${String(input.day).padStart(2, '0')} ${String(input.hour).padStart(2, '0')}:${String(input.minute ?? 0).padStart(2, '0')}`;
    saveProfile({ name: name.trim() || `${result.pillars[0].gan}${result.pillars[0].zhi}年命主`, input });
    saveRecord({
      type: 'bazi',
      title: `八字排盘 · ${label} · ${result.pillars[2].gan}${result.pillars[2].zhi}日`,
      payload: { input, result },
    });
    onSaved?.();
    alert('已保存到「命笺档案」');
  };

  return (
    <div className="panel">
      <div className="card">
        <div className="card-title">
          <span className="title-mark">壹</span>
          <h2>四柱八字排盘</h2>
          <span className="tag">公历 / 农历</span>
        </div>
        <p className="hint">以出生年月日时换算农历与节气，排出年月日时四柱、藏干十神、纳音与大运流年。</p>

        <div className="form-grid">
          <div className="field">
            <span>历法</span>
            <div className="seg">
              <button type="button" className={calendar === 'solar' ? 'active' : ''}
                onClick={() => switchCalendar('solar')}>公历</button>
              <button type="button" className={calendar === 'lunar' ? 'active' : ''}
                onClick={() => switchCalendar('lunar')}>农历</button>
            </div>
          </div>
          <div className="field">
            <span>性别</span>
            <div className="seg">
              <button type="button" className={gender === 'male' ? 'active' : ''}
                onClick={() => setGender('male')}>乾造（男）</button>
              <button type="button" className={gender === 'female' ? 'active' : ''}
                onClick={() => setGender('female')}>坤造（女）</button>
            </div>
          </div>
        </div>

        <DateTimeInput
          label={calendar === 'lunar' ? '出生农历日期时间' : '出生公历日期时间'}
          value={dtText}
          onChange={handleDateTime}
          calendar={calendar}
          showLeapToggle={calendar === 'lunar'}
          leapMonth={leapMonth}
          onLeapMonthChange={switchLeap}
          hint={calendar === 'lunar'
            ? '格式 YYYY-MM-DD HH:mm（24 小时制），例：1996-06-29 09:30；闰月请勾选下方选项'
            : '格式 YYYY-MM-DD HH:mm（24 小时制），例：1996-08-15 09:30'}
        />

        <div className="field">
          <span>快捷选择时辰（将替换时间部分为 HH:30）</span>
          <div className="shichen-grid">
            {SHICHEN_OPTIONS.map((s) => (
              <button key={s.zhi} type="button"
                className={`shichen-btn ${dtCheck.ok && dtCheck.value.hour === s.hour ? 'active' : ''}`}
                onClick={() => pickShichen(s.hour)}>
                <b>{s.zhi}时</b><small>{s.range.slice(0, 5)}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="action-row">
          <button className="btn primary" onClick={run} disabled={!dtCheck.ok}>起 盘 排 命</button>
          <input className="name-input" placeholder="命主称谓（存档可选）" value={name}
            onChange={(e) => setName(e.target.value)} />
          <button className="btn ghost" onClick={save} disabled={!dtCheck.ok}>存档</button>
        </div>
      </div>

      {result && (
        <>
          <div className="card">
            <div className="sub-title">命盘总览</div>
            <div className="meta-line">
              <span>公历 {result.solarText}</span>
              <span>农历 {result.lunarText}</span>
              <span>生肖 {result.shengXiao}</span>
              <span>{gender === 'male' ? '乾造' : '坤造'}</span>
            </div>
            <div className="pillars">
              {result.pillars.map((p) => (
                <div className="pillar" key={p.label}>
                  <div className="pillar-label">{p.label}</div>
                  <div className="pillar-gan" style={{ color: WUXING_COLOR[p.ganWuXing] }}>
                    <b>{p.gan}</b><small>{p.ganShiShen}</small>
                  </div>
                  <div className="pillar-zhi" style={{ color: WUXING_COLOR[p.zhiWuXing] }}>
                    <b>{p.zhi}</b>
                    <div className="canggan">
                      {p.canggan.map((g, i) => (
                        <span key={`${g}${i}`} title={p.zhiShiShen[i]}>{g}</span>
                      ))}
                    </div>
                    <small>{p.zhiShiShen.join('·')}</small>
                  </div>
                  <div className="pillar-foot">
                    <span>{p.naYin}</span>
                    <span>{p.changSheng}</span>
                    <span>空{p.xunKong}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="summary-box">{result.summary}</div>
          </div>

          <div className="card">
            <div className="sub-title">五行旺衰</div>
            {WUXING_ORDER.map((wx) => (
              <div className="wx-row" key={wx}>
                <span className="wx-name" style={{ color: WUXING_COLOR[wx] }}>{wx}</span>
                <div className="wx-bar">
                  <div className="wx-fill" style={{ width: `${Math.min(100, result.wuxingPercent[wx] * 3.2)}%`, background: WUXING_COLOR[wx] }} />
                </div>
                <span className="wx-val">{result.wuxingPercent[wx]}%</span>
                <span className={`wx-tag ${result.favorable.includes(wx) ? 'fav' : result.unfavorable.includes(wx) ? 'unfav' : ''}`}>
                  {result.favorable.includes(wx) ? '喜' : result.unfavorable.includes(wx) ? '忌' : '平'}
                </span>
              </div>
            ))}
            <div className="detail-line"><b>日主：</b>{result.dayMaster}{result.dayMasterWuXing} · <b>强弱：</b>{result.strength}（{result.strengthScore}%） · <b>调候：</b>{result.tiaohou}</div>
          </div>

          <div className="card">
            <div className="sub-title">神煞参断</div>
            <div className="chip-wrap">
              {result.shenSha.length === 0 && <span className="hint">四柱未逢下表神煞</span>}
              {result.shenSha.map((s, i) => (
                <span className={`chip ${s.category === '吉' ? 'good' : s.category === '凶' ? 'bad' : ''}`}
                  key={`${s.name}${s.zhi}${i}`} title={s.desc}>
                  {s.name} · {s.zhi}
                </span>
              ))}
            </div>
            {result.shenSha.length > 0 && (
              <ul className="plain-list">
                {Array.from(new Map(result.shenSha.map((s) => [s.name, s])).values()).map((s) => (
                  <li key={s.name}><b>{s.name}</b>：{s.desc}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="card">
            <div className="sub-title">大运流转</div>
            <div className="hint">{result.startYun}</div>
            <div className="scroll-row">
              {result.daYun.map((d) => (
                <div className="yun-card" key={`${d.startAge}${d.ganZhi}`}>
                  <b>{d.ganZhi}</b>
                  <span>{d.startAge}-{d.endAge}岁</span>
                  <small>{d.startYear}年 · {d.shiShen}</small>
                </div>
              ))}
            </div>
            <div className="sub-title small">流年参考</div>
            <div className="chip-wrap">
              {result.liuNian.map((l) => (
                <span className="chip" key={l.year}>{l.year} {l.ganZhi} · {l.shiShen}</span>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="sub-title">当日黄历</div>
            <div className="detail-line"><b>节气：</b>{result.huangli.jieqi} · <b>{result.huangli.chong}</b> · 煞{result.huangli.sha}</div>
            <div className="huangli-row"><span className="lucky">宜</span><span>{result.huangli.yi.join('、') || '诸事不宜'}</span></div>
            <div className="huangli-row"><span className="unlucky">忌</span><span>{result.huangli.ji.join('、') || '无'}</span></div>
          </div>

          <div className="card">
            <div className="sub-title">十神速查</div>
            <div className="shishen-grid">
              {Object.entries(SHISHEN_DESC).map(([k, v]) => (
                <div key={k}><b>{k}</b><span>{v}</span></div>
              ))}
            </div>
          </div>

          {reading && (
            <ProInterpretation
              reading={reading} question={question} onQuestionChange={setQuestion}
              onOpenVip={onOpenVip} membershipVersion={membershipVersion}
              castSeq={castSeq} title="这份命盘怎么解读"
              focusLabel="所问用神"
            />
          )}
        </>
      )}
      <p className="disclaimer">※ 传统命理文化推演，仅供文化交流与娱乐参考，不构成人生、医疗、投资等决策建议。</p>
    </div>
  );
};
