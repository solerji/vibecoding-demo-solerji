import React, { useMemo, useState } from 'react';
import {
  castXiaoLiuRen, LIUREN_GODS, LIUREN_MATTERS,
  type XiaoLiuRenResult,
} from '../core/xiaoliuren';
import { createXiaoLiuRenReading } from '../core/proReading';
import {
  currentLunarDateTimeText, parseDateTime, toLunarInfo,
  type DateTimeCheck,
} from '../core/datetime';
import { DateTimeInput } from './DateTimeInput';
import { ProInterpretation } from './ProInterpretation';
import { saveRecord } from '../core/storage';

interface Props {
  onSaved?: () => void;
  onOpenVip: () => void;
  membershipVersion: number;
}

export const XiaoliurenPanel: React.FC<Props> = ({ onSaved, onOpenVip, membershipVersion }) => {
  const [mode, setMode] = useState<'time' | 'random'>('time');
  const [dtText, setDtText] = useState(() => currentLunarDateTimeText());
  const [dtCheck, setDtCheck] = useState<DateTimeCheck>(() =>
    parseDateTime(currentLunarDateTimeText(), { calendar: 'lunar' }));
  const [matter, setMatter] = useState('求财');
  const [result, setResult] = useState<XiaoLiuRenResult | null>(null);
  const [question, setQuestion] = useState('');
  const [castSeq, setCastSeq] = useState(0);

  const reading = useMemo(
    () => result ? createXiaoLiuRenReading(question, result) : null,
    [result, question],
  );

  const handleDateTime = (text: string, check: DateTimeCheck) => {
    setDtText(text);
    setDtCheck(check);
  };

  const cast = () => {
    if (mode === 'time' && !dtCheck.ok) return;
    const info = mode === 'time' && dtCheck.ok ? toLunarInfo(dtCheck.value) : null;
    const r = castXiaoLiuRen({
      mode,
      lunarMonth: info?.lunarMonth,
      lunarDay: info?.lunarDay,
      timeZhi: info?.timeZhi,
      matter,
    });
    setResult(r);
    setCastSeq((s) => s + 1);
    saveRecord({
      type: 'xiaoliuren',
      title: `小六壬 · ${mode === 'random' ? '随机起卦' : `农历${info?.lunarText}`} · ${r.result.name}`,
      payload: r,
    });
    onSaved?.();
  };

  const fillNow = () => {
    const text = currentLunarDateTimeText();
    handleDateTime(text, parseDateTime(text, { calendar: 'lunar' }));
  };

  return (
    <div className="panel">
      <div className="card">
        <div className="card-title">
          <span className="title-mark">叁</span>
          <h2>小六壬占卜</h2>
          <span className="tag">大安 · 留连 · 速喜 · 赤口 · 小吉 · 空亡</span>
        </div>
        <p className="hint">以农历月、日、时辰顺数六神，月宫主起因、日宫主过程、时宫主结果，以末宫定吉凶。</p>

        <div className="seg wide">
          <button type="button" className={mode === 'time' ? 'active' : ''} onClick={() => setMode('time')}>时辰起卦</button>
          <button type="button" className={mode === 'random' ? 'active' : ''} onClick={() => setMode('random')}>随机起卦</button>
        </div>

        {mode === 'time' ? (
          <>
            <DateTimeInput
              label="起卦农历日期时间"
              value={dtText}
              onChange={handleDateTime}
              calendar="lunar"
              hint="格式 YYYY-MM-DD HH:mm（24 小时制），例：2026-12-25 10:30；系统按农历年月日与时辰起卦"
            />
            {dtCheck.ok && (
              <div className="detail-line">对应农历：<b>{toLunarInfo(dtCheck.value).lunarText}</b></div>
            )}
            <button className="btn tiny ghost" onClick={fillNow}>填入当前农历时辰</button>
          </>
        ) : (
          <p className="hint">随机取三数，模拟掷筹起卦，适合随念一问、即刻得断。</p>
        )}

        <div className="field">
          <span>所占事项</span>
          <div className="matter-grid">
            {LIUREN_MATTERS.map((m) => (
              <button key={m} type="button" className={`chip-btn ${matter === m ? 'active' : ''}`} onClick={() => setMatter(m)}>{m}</button>
            ))}
          </div>
        </div>
        <button className="btn primary big" onClick={cast} disabled={mode === 'time' && !dtCheck.ok}>起 卦 断 六 神</button>
      </div>

      <div className="card">
        <div className="sub-title">六神排位</div>
        <div className="liuren-track">
          {LIUREN_GODS.map((g, i) => (
            <div key={g.name} className={`liuren-node ${result?.result.name === g.name ? 'hit' : ''}`}>
              <b>{g.name}</b>
              <small>{g.fortune}</small>
              <span className="liuren-idx">{i + 1}</span>
            </div>
          ))}
        </div>
        {result && (
          <>
            <div className="three-palaces">
              <div className="palace"><small>月初 · 起因</small><b>{result.monthGod.name}</b><span>{result.monthGod.wuxing} · {result.monthGod.direction}</span></div>
              <div className="palace"><small>日宫 · 过程</small><b>{result.dayGod.name}</b><span>{result.dayGod.wuxing} · {result.dayGod.direction}</span></div>
              <div className="palace final"><small>时宫 · 结果</small><b>{result.result.name}</b><span>{result.result.fortune}</span></div>
            </div>
            <div className="result-head">
              <span className="result-badge">{result.result.fortune}</span>
              <h3>末宫落「{result.result.name}」</h3>
              <span className="tag">{result.result.alias}</span>
            </div>
            <div className="verse">{result.result.quick}</div>
            <div className="detail-line"><b>五行方位：</b>{result.result.wuxing} · {result.result.direction} · 色{result.result.color} · 数{result.result.numbers}</div>
            <div className="detail-line"><b>卦象：</b>{result.result.symbol}</div>
            <div className="summary-box"><b>断语：</b>{result.result.detail}</div>
            <div className="summary-box accent"><b>问「{result.matter}」：</b>{result.matterText}</div>
            <div className="detail-line"><b>应期：</b>{result.result.timing}</div>
            <div className="detail-line"><b>人物：</b>{result.result.person}</div>
            <div className="detail-line"><b>综合：</b>{result.synthesis}</div>
          </>
        )}
      </div>
      {reading && (
        <ProInterpretation
          reading={reading} question={question} onQuestionChange={setQuestion}
          onOpenVip={onOpenVip} membershipVersion={membershipVersion}
          castSeq={castSeq} title="这一卦是什么意思"
        />
      )}
      <p className="disclaimer">※ 小六壬为传统民间占法，结果仅供文化娱乐参考。</p>
    </div>
  );
};
