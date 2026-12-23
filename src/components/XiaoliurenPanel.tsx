import React, { useState } from 'react';
import { Solar } from 'lunar-javascript';
import { castXiaoLiuRen, LIUREN_GODS, LIUREN_MATTERS, ZHI_HOUR_NUM, type XiaoLiuRenResult } from '../core/xiaoliuren';
import { saveRecord } from '../core/storage';

const ZHI_LIST = Object.keys(ZHI_HOUR_NUM);

function currentLunar() {
  const l = Solar.fromDate(new Date()).getLunar();
  return {
    lunarMonth: Math.abs(l.getMonth()),
    lunarDay: l.getDay(),
    timeZhi: l.getTimeZhi(),
  };
}

export const XiaoliurenPanel: React.FC<{ onSaved?: () => void }> = ({ onSaved }) => {
  const [mode, setMode] = useState<'time' | 'random'>('time');
  const [lunarMonth, setLunarMonth] = useState(currentLunar().lunarMonth);
  const [lunarDay, setLunarDay] = useState(currentLunar().lunarDay);
  const [timeZhi, setTimeZhi] = useState(currentLunar().timeZhi);
  const [matter, setMatter] = useState('求财');
  const [result, setResult] = useState<XiaoLiuRenResult | null>(null);

  const cast = () => {
    const r = castXiaoLiuRen({ mode, lunarMonth, lunarDay, timeZhi, matter });
    setResult(r);
    saveRecord({
      type: 'xiaoliuren',
      title: `小六壬 · ${mode === 'random' ? '随机起卦' : `农历${lunarMonth}月${lunarDay}日${timeZhi}时`} · ${r.result.name}`,
      payload: r,
    });
    onSaved?.();
  };

  const fillNow = () => {
    const cur = currentLunar();
    setLunarMonth(cur.lunarMonth);
    setLunarDay(cur.lunarDay);
    setTimeZhi(cur.timeZhi);
    setMode('time');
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
            <div className="form-grid three">
              <label className="field"><span>农历月</span>
                <input type="number" min={1} max={12} value={lunarMonth} onChange={(e) => setLunarMonth(Number(e.target.value))} />
              </label>
              <label className="field"><span>农历日</span>
                <input type="number" min={1} max={30} value={lunarDay} onChange={(e) => setLunarDay(Number(e.target.value))} />
              </label>
              <label className="field"><span>时辰</span>
                <select value={timeZhi} onChange={(e) => setTimeZhi(e.target.value)}>
                  {ZHI_LIST.map((z) => <option key={z} value={z}>{z}时</option>)}
                </select>
              </label>
            </div>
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
        <button className="btn primary big" onClick={cast}>起 卦 断 六 神</button>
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
      <p className="disclaimer">※ 小六壬为传统民间占法，结果仅供文化娱乐参考。</p>
    </div>
  );
};
