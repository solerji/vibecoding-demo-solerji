import React, { useMemo, useState } from 'react';
import { ALL_HEXAGRAMS, YAO_NAMES } from '../core/yijing';
import { castCoinHexagram } from '../core/meihua';
import { SAMPLE_QUESTIONS } from '../core/question';
import {
  PRO_METHODS, PRO_SPREADS, createLiuYaoReading, createMeihuaReading, createTarotReading,
  type ProMethod, type ProReading,
} from '../core/proReading';
import type { SpreadId } from '../core/tarot';
import { getMembership, getDaysLeft, consumeDeepRead } from '../core/membership';
import { saveRecord } from '../core/storage';
import { HexagramView } from './HexagramView';

interface Props {
  onOpenVip: () => void;
  membershipVersion: number;
}

const TONE_CLASS: Record<ProReading['tone'], string> = {
  顺势: 'good', 可调: 'mid', 宜守: 'warn', 待定: 'mid',
};

export const MemberReadingPanel: React.FC<Props> = ({ onOpenVip, membershipVersion }) => {
  const [method, setMethod] = useState<ProMethod>('liuyao');
  const [question, setQuestion] = useState('');
  const [spreadId, setSpreadId] = useState<SpreadId>('three');
  const [reading, setReading] = useState<ProReading | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [manualBits, setManualBits] = useState('000000');
  const [manualMoving, setManualMoving] = useState('3,4');

  const membership = useMemo(() => getMembership(), [membershipVersion]);
  const isVip = membership.active;
  const daysLeft = getDaysLeft(membership);

  const run = (source: 'coin' | 'manual' | 'auto') => {
    if (!isVip) { onOpenVip(); return; }
    if (!question.trim()) {
      setNotice('请先写下你具体想问的一件事，包含对象与想看到的结果，例如「未来三个月这笔合作款能否按时收回」。');
      return;
    }
    const check = consumeDeepRead();
    if (!check.allowed) { setNotice(check.message); onOpenVip(); return; }
    setNotice('');
    setBusy(true);
    window.setTimeout(() => {
      let result: ProReading;
      if (method === 'liuyao') {
        let bits: string;
        let moving: number[];
        if (source === 'manual') {
          bits = manualBits;
          moving = manualMoving.split(/[,，\s]+/).map((s) => Number(s.trim())).filter((n) => n >= 1 && n <= 6);
        } else {
          const coin = castCoinHexagram();
          bits = coin.bits;
          moving = coin.movingYaos;
        }
        result = createLiuYaoReading(question, bits, moving);
      } else if (method === 'meihua') {
        result = createMeihuaReading(question);
      } else {
        result = createTarotReading(question, method, spreadId);
      }
      setReading(result);
      setBusy(false);
      saveRecord({
        type: 'pro',
        title: `专业解卦 · ${result.analysis.profile.label} · ${question.trim().slice(0, 18)}`,
        payload: { id: result.id, method: result.method, verdict: result.verdict, tone: result.tone, question: result.analysis.raw },
      });
    }, 360);
  };

  return (
    <div className="panel">
      <div className="card">
        <div className="card-title">
          <span className="title-mark">专</span>
          <h2>会员专业解卦</h2>
          <span className="tag">一事一问 · 卦书体例</span>
        </div>
        <p className="hint">写下具体问题，系统先识别问题方向、取用神，再依《卜筮正宗》《增删卜易》《周易》《梅花易数》等体例分层解读，给出有条件结论、应期线索与行动建议。</p>
        <div className={`vip-mini-bar ${isVip ? 'is-vip' : ''}`}>
          <span>{isVip
            ? `✦ ${membership.label || '会员生效中'} · 剩余 ${daysLeft} 天 · 专业解卦不限次`
            : '本模块为会员专享，开通后可输入问题获取完整专业解卦'}</span>
          {!isVip && <button className="btn tiny primary" onClick={onOpenVip}>开通会员</button>}
        </div>

        <div className="field" style={{ marginTop: 12 }}>
          <span>先写下你所问的具体一件事（必填）</span>
          <textarea className="question-input" rows={3} maxLength={120}
            placeholder="例如：未来三个月这笔合作款能否按时收回？"
            value={question} onChange={(e) => setQuestion(e.target.value)} />
          <div className="matter-grid" style={{ margin: '4px 0 0' }}>
            {SAMPLE_QUESTIONS.map((s) => (
              <button key={s.text} type="button" className="chip-btn" onClick={() => setQuestion(s.text)}>
                {s.text}
              </button>
            ))}
          </div>
        </div>

        <div className="sub-title small">选择术数</div>
        <div className="matter-grid">
          {PRO_METHODS.map((m) => (
            <button key={m.id} type="button" className={`chip-btn ${method === m.id ? 'active' : ''}`}
              onClick={() => { setMethod(m.id); setNotice(''); }}>
              {m.icon} {m.name}
            </button>
          ))}
        </div>
        <p className="hint">{PRO_METHODS.find((m) => m.id === method)?.desc}</p>

        {(method === 'waite' || method === 'lenormand') && (
          <div className="field">
            <span>选择牌阵</span>
            <div className="matter-grid">
              {PRO_SPREADS[method].map((s) => (
                <button key={s} type="button" className={`chip-btn ${spreadId === s ? 'active' : ''}`}
                  onClick={() => setSpreadId(s)}>
                  {s === 'three' ? '三张牌阵' : s === 'five' ? '五张牌阵' : s === 'celtic' ? '凯尔特十字（10张）' : '三行九宫（9张）'}
                </button>
              ))}
            </div>
          </div>
        )}

        {method === 'liuyao' && (
          <details className="manual-cast">
            <summary>指定卦象复核（可对照已有卦盘）</summary>
            <div className="form-grid">
              <div className="field">
                <span>本卦</span>
                <select value={manualBits} onChange={(e) => setManualBits(e.target.value)}>
                  {ALL_HEXAGRAMS.map((h) => <option key={h.id} value={h.id}>{h.order}. {h.fullName}</option>)}
                </select>
              </div>
              <div className="field">
                <span>动爻（逗号分隔，留空为静卦）</span>
                <input type="text" value={manualMoving} onChange={(e) => setManualMoving(e.target.value)} placeholder="如 3,4" />
              </div>
            </div>
            <button className="btn tiny ghost" onClick={() => run('manual')} disabled={busy || !isVip}>
              按指定卦象解卦
            </button>
          </details>
        )}

        <button className="btn primary big" onClick={() => run(method === 'liuyao' ? 'coin' : 'auto')} disabled={busy}>
          {busy ? '正在按卦书体例推演…' : isVip ? '起 卦 并 专 业 解 卦' : '开通会员后启用专业解卦'}
        </button>
        {notice && <p className="field-error">{notice}</p>}
      </div>

      {reading && (
        <>
          <div className="card">
            <div className="card-title">
              <span className="title-mark">断</span>
              <h2>专业解卦反馈</h2>
              <span className="tag">{reading.analysis.profile.icon} {reading.analysis.profile.label}</span>
              <span className={`tone-badge ${TONE_CLASS[reading.tone]}`}>{reading.tone}</span>
            </div>
            <div className="detail-line"><b>所问：</b>{reading.analysis.raw}</div>
            <div className="meta-line">
              <span>主用神：<b>{reading.analysis.profile.yongShen}</b></span>
              <span>时间线索：{reading.analysis.timeHint}</span>
              <span>{reading.createdAt}</span>
            </div>
            <div className="summary-box accent"><b>一句话断语：</b>{reading.verdict}</div>
          </div>

          {reading.chart && (
            <>
              <div className="card">
                <div className="sub-title">本卦与变卦 · 纳甲装卦</div>
                <div className="meta-line">
                  <span>{reading.chart.ben.fullName} → {reading.chart.bian.fullName}</span>
                  <span>{reading.chart.gong}宫（{reading.chart.gongWx}·{reading.chart.gongPosition}）</span>
                  <span>月建 {reading.chart.yueJian} · 日辰 {reading.chart.riGan}{reading.chart.riZhi}</span>
                  <span>旬空 {reading.chart.xunKong.join('') || '无'} · 月破 {reading.chart.yuePo}</span>
                </div>
                <div className="hex-pair">
                  <HexagramView bits={reading.chart.ben.bits} movingYaos={reading.chart.movingYaos}
                    label={`本卦 · ${reading.chart.ben.fullName}`} symbol={reading.chart.ben.symbol} />
                  {reading.chart.movingYaos.length > 0 && (
                    <HexagramView bits={reading.chart.bian.bits}
                      label={`变卦 · ${reading.chart.bian.fullName}`} symbol={reading.chart.bian.symbol} />
                  )}
                </div>
                <div className="na-jia-table">
                  {[...reading.chart.lines].reverse().map((l) => (
                    <div className={`na-jia-row ${l.isMoving ? 'moving' : ''}`} key={l.index}>
                      <span className="nj-name">{YAO_NAMES[l.index - 1]}爻</span>
                      <span className="nj-shen">{l.liuShen}</span>
                      <span className="nj-qin">{l.liuQin}</span>
                      <span className="nj-zhi">{l.naZhi}{l.naZhiWx}</span>
                      <span className="nj-mark">{l.isShi ? '世' : l.isYing ? '应' : ''}{l.isMoving ? '○动' : ''}</span>
                      <span className="nj-change">{l.changedZhi ? `→ ${l.changedLiuQin}${l.changedZhi}` : ''}</span>
                    </div>
                  ))}
                </div>
                <p className="hint" style={{ marginBottom: 0 }}>装卦规则可逐项复核：八宫定世应 · 纳支定五行 · 以宫五行为「我」安六亲 · 日干起六神。</p>
              </div>
            </>
          )}

          <div className="card">
            <div className="sub-title">分层解卦（依古籍体例）</div>
            {reading.sections.map((s, i) => (
              <div className="pro-section" key={i}>
                <div className="pro-section-head"><b>{s.title}</b><span className="pro-source">{s.source}</span></div>
                <div className="pro-section-body">{s.content}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="sub-title">应期与行动建议</div>
            <div className="summary-box"><b>应期线索：</b>{reading.timing}</div>
            <div className="sub-title small">针对「{reading.analysis.profile.label}」的可执行建议</div>
            <ol className="plain-list">
              {reading.actions.map((a, i) => <li key={i}>{a}</li>)}
            </ol>
            <p className="disclaimer" style={{ textAlign: 'left', marginTop: 12 }}>{reading.caveat}</p>
          </div>
        </>
      )}
    </div>
  );
};
