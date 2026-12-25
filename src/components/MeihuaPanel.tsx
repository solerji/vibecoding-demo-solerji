import React, { useMemo, useState } from 'react';
import { castMeihua, type MeihuaMode, type MeihuaResult } from '../core/meihua';
import { YAO_NAMES } from '../core/yijing';
import { createMeihuaReading } from '../core/proReading';
import { HexagramView } from './HexagramView';
import { ProInterpretation } from './ProInterpretation';
import {
  currentLunarDateTimeText, parseDateTime, toLunarInfo,
  type DateTimeCheck,
} from '../core/datetime';
import { DateTimeInput } from './DateTimeInput';
import { saveRecord } from '../core/storage';

interface Props {
  onSaved?: () => void;
  onOpenVip: () => void;
  membershipVersion: number;
}

export const MeihuaPanel: React.FC<Props> = ({ onSaved, onOpenVip, membershipVersion }) => {
  const [mode, setMode] = useState<MeihuaMode>('random');
  const [nums, setNums] = useState('');
  const [dtText, setDtText] = useState(() => currentLunarDateTimeText());
  const [dtCheck, setDtCheck] = useState<DateTimeCheck>(() =>
    parseDateTime(currentLunarDateTimeText(), { calendar: 'lunar' }));
  const [result, setResult] = useState<MeihuaResult | null>(null);
  const [shaking, setShaking] = useState(false);
  const [question, setQuestion] = useState('');
  const [castSeq, setCastSeq] = useState(0);

  const reading = useMemo(
    () => result ? createMeihuaReading(question, result) : null,
    [result, question],
  );

  const handleDateTime = (text: string, check: DateTimeCheck) => {
    setDtText(text);
    setDtCheck(check);
  };

  const cast = () => {
    if (mode === 'time' && !dtCheck.ok) return;
    const info = dtCheck.ok ? toLunarInfo(dtCheck.value) : null;
    try {
      const r = castMeihua({
        mode,
        numbers: nums.split(/[\s,，、]+/).map(Number).filter((n) => !Number.isNaN(n)),
        yearZhi: info?.yearZhi,
        lunarMonth: info?.lunarMonth,
        lunarDay: info?.lunarDay,
        timeZhi: info?.timeZhi,
      });
      setResult(r);
      setCastSeq((s) => s + 1);
      saveRecord({
        type: 'meihua',
        title: `梅花易数 · ${r.lotLevel} · ${r.ben.fullName}`,
        payload: { mode: r.mode, numbers: r.numbers, bits: r.bits, movingYao: r.movingYao },
      });
      onSaved?.();
    } catch (e) {
      alert(e instanceof Error ? e.message : '起卦参数有误');
    }
  };

  const shake = () => {
    setShaking(true);
    setTimeout(() => { setShaking(false); cast(); }, 520);
  };

  return (
    <div className="panel">
      <div className="card">
        <div className="card-title">
          <span className="title-mark">肆</span>
          <h2>梅花易数 · 随机摇签</h2>
          <span className="tag">先天八卦 · 体用生克</span>
        </div>
        <p className="hint">承邵雍梅花易数之法：以随机抽签、报数或时间起卦，取先天卦数（乾一兑二离三震四巽五坎六艮七坤八），定本卦、互卦、变卦，以体用生克断吉凶。</p>

        <div className="seg wide">
          <button type="button" className={mode === 'random' ? 'active' : ''} onClick={() => setMode('random')}>随机摇签</button>
          <button type="button" className={mode === 'number' ? 'active' : ''} onClick={() => setMode('number')}>数字起卦</button>
          <button type="button" className={mode === 'time' ? 'active' : ''} onClick={() => setMode('time')}>时间起卦</button>
        </div>

        {mode === 'random' ? (
          <div className="lot-box">
            <div className={`lot-tube ${shaking ? 'shaking' : ''}`}>
              <span>签</span>
              <i>卦</i>
              <i>筹</i>
            </div>
            <p className="hint">静心默念所问，摇签三数定上卦、下卦与动爻</p>
            <button className="btn primary big" onClick={shake} disabled={shaking}>
              {shaking ? '摇签中…' : '摇 签 起 卦'}
            </button>
          </div>
        ) : mode === 'number' ? (
          <div className="field">
            <span>输入 2～3 个数字（空格或逗号分隔）</span>
            <input className="search-input" inputMode="text" placeholder="例如：38 27 15" value={nums}
              onChange={(e) => setNums(e.target.value)} />
            <p className="hint">两数：上卦取数一、下卦取数二、动爻取两数之和；三数：上卦取前两数之和、下卦取后两数之和、动爻取三数之和。</p>
            <button className="btn primary big" onClick={cast}>报 数 起 卦</button>
          </div>
        ) : (
          <div className="field">
            <p className="hint">按所选农历年月日时起卦：上卦＝(年支序+月+日)÷8余数，下卦再加时支序，动爻除以 6 取余。</p>
            <DateTimeInput
              label="起卦农历日期时间"
              value={dtText}
              onChange={handleDateTime}
              calendar="lunar"
              hint="格式 YYYY-MM-DD HH:mm（24 小时制），例：2026-12-25 10:30"
            />
            {dtCheck.ok && (
              <div className="detail-line">对应农历：<b>{toLunarInfo(dtCheck.value).lunarText}</b></div>
            )}
            <button className="btn primary big" onClick={cast} disabled={!dtCheck.ok}>以 此 时 起 卦</button>
          </div>
        )}
      </div>

      {result && (
        <>
          <div className="card center">
            <div className="lot-level">{result.lotLevel}</div>
            <div className="detail-line">起卦之数：{result.numbers.join(' · ')} ｜ 上卦{result.upperNum}（{result.upper.name}）· 下卦{result.lowerNum}（{result.lower.name}）· 动爻第{result.movingYao}爻</div>
            <div className="hex-pair">
              <HexagramView bits={result.ben.bits} movingYaos={[result.movingYao]}
                label={`本卦 · ${result.ben.fullName}`} symbol={result.ben.symbol} />
              <HexagramView bits={result.bian.bits}
                label={`变卦 · ${result.bian.fullName}`} symbol={result.bian.symbol} />
            </div>
          </div>

          <div className="card">
            <div className="sub-title">体用生克</div>
            <div className="tiyong-row">
              <div className="tiyong-card"><small>体卦（我）</small><b>{result.ti.name}{result.ti.xiang}</b><span>{result.ti.wuxing} · {result.ti.nature}</span></div>
              <div className={`relation-badge ${result.relation.fortune === '吉' ? 'good' : result.relation.fortune === '凶' ? 'bad' : ''}`}>
                {result.relation.label}
              </div>
              <div className="tiyong-card"><small>用卦（事）</small><b>{result.yong.name}{result.yong.xiang}</b><span>{result.yong.wuxing} · {result.yong.nature}</span></div>
            </div>
            <div className="summary-box">{result.relation.desc}</div>
            <div className="summary-box accent"><b>本卦卦辞：</b>{result.ben.guaCi}</div>
            <div className="yao-ci"><b>{YAO_NAMES[result.movingYao - 1]}爻动：</b>{result.yaoCi}
              {result.yaoXiang && <><br /><small>《象》曰：{result.yaoXiang}</small></>}
            </div>
            <div className="detail-line"><b>变卦：</b>{result.bian.fullName} · {result.bian.guaCi}</div>
            <div className="detail-line"><b>应期：</b>{result.timing}</div>
          </div>

          <div className="card">
            <div className="sub-title">互卦 · 错卦 · 综卦</div>
            <div className="hex-triple">
              <HexagramView bits={result.hu.bits} label={`互卦 · ${result.hu.fullName}`} compact />
              <HexagramView bits={result.cuo.bits} label={`错卦 · ${result.cuo.fullName}`} compact />
              <HexagramView bits={result.zong.bits} label={`综卦 · ${result.zong.fullName}`} compact />
            </div>
            <div className="detail-line"><b>互卦（过程）：</b>{result.hu.guaCi}</div>
            <div className="summary-box"><b>完整断辞：</b>{result.interpretation}</div>
          </div>
          {reading && (
            <ProInterpretation
              reading={reading} question={question} onQuestionChange={setQuestion}
              onOpenVip={onOpenVip} membershipVersion={membershipVersion}
              castSeq={castSeq} title="这一签是什么意思"
            />
          )}
        </>
      )}
      <p className="disclaimer">※ 梅花易数为传统象数之学，摇签结果仅供文化娱乐参考。</p>
    </div>
  );
};
