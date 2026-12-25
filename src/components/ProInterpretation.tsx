import React, { useEffect, useMemo, useState } from 'react';
import { getDeepReadQuota, consumeDeepRead } from '../core/membership';
import { saveRecord } from '../core/storage';
import { SAMPLE_QUESTIONS } from '../core/question';
import type { ProReading } from '../core/proReading';

interface Props {
  reading: ProReading;
  question: string;
  onQuestionChange: (q: string) => void;
  onOpenVip: () => void;
  membershipVersion: number;
  castSeq: number;
  title?: string;
  focusLabel?: string;
}

const TONE_CLASS: Record<ProReading['tone'], string> = {
  顺势: 'good', 可调: 'mid', 宜守: 'warn', 待定: 'mid',
};

const METHOD_LABEL: Record<ProReading['method'], string> = {
  liuyao: '六爻纳甲 · 卦书体例',
  meihua: '梅花易数 · 体用诀',
  xiaoliuren: '小六壬 · 三宫连断',
  bazi: '子平八字 · 旺衰喜用',
  waite: '韦特塔罗 · 问题导向',
  lenormand: '雷诺曼 · 相邻连读',
};

/** 内嵌在各大类结果下的「按问题专业解卦」：起卦即得判词，会员直接展开典籍分层解读 */
export const ProInterpretation: React.FC<Props> = ({
  reading, question, onQuestionChange, onOpenVip,
  membershipVersion, castSeq, title, focusLabel,
}) => {
  const quota = useMemo(() => getDeepReadQuota(), [membershipVersion]);
  const [unlocked, setUnlocked] = useState(quota.isVip);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setUnlocked(quota.isVip);
    setNotice('');
  }, [castSeq, quota.isVip]);

  const openFull = () => {
    const res = consumeDeepRead();
    if (!res.allowed) {
      setNotice(res.message);
      onOpenVip();
      return;
    }
    setUnlocked(true);
    setNotice(res.message || '已启封本次完整解卦');
    saveRecord({
      type: 'pro',
      title: `专业解卦 · ${reading.analysis.profile.label} · ${(question || reading.analysis.raw).trim().slice(0, 16) || '通盘'}`,
      payload: {
        id: reading.id, method: reading.method, verdict: reading.verdict,
        tone: reading.tone, question: question || reading.analysis.raw,
      },
    });
  };

  return (
    <div className="card pro-inline">
      <div className="ornament-line"><span>◆</span></div>
      <div className="card-title">
        <span className="title-mark seal">判</span>
        <h2>{title || '专业解卦'}</h2>
        <span className="tag">{METHOD_LABEL[reading.method]}</span>
      </div>

      <div className="field">
        <span>结合你所问的具体一件事（改问题即重解，无需重新起卦）</span>
        <input className="search-input" type="text" maxLength={120}
          placeholder="例如：未来三个月这笔合作款能否按时收回？"
          value={question} onChange={(e) => onQuestionChange(e.target.value)} />
        <div className="matter-grid compact">
          {SAMPLE_QUESTIONS.map((s) => (
            <button key={s.text} type="button" className={`chip-btn ${question === s.text ? 'active' : ''}`}
              onClick={() => onQuestionChange(s.text)}>{s.text}</button>
          ))}
        </div>
      </div>

      <div className="pro-scroll">
        <div className="pro-scroll-head">
          <span className="pro-seal">断</span>
          <div className="pro-scroll-title">
            <b>{reading.analysis.profile.icon} {reading.analysis.profile.label}</b>
            <span className={`tone-badge ${TONE_CLASS[reading.tone]}`}>{reading.tone}</span>
          </div>
        </div>
        <div className="pro-verdict">{reading.verdict}</div>
        <div className="pro-meta">
          <span>{focusLabel || '取用焦点'}：<b>{reading.analysis.profile.yongShen}</b></span>
          <span>时间线索：{reading.analysis.timeHint}</span>
        </div>
      </div>

      {!unlocked ? (
        <div className="vip-lock pro-unlock">
          <div className="vip-lock-badge">✦ 会员专享 · 卦书体例全解</div>
          <p>启封后可看：{reading.sections.length} 层典籍依据（逐节标注出处）、应期线索与针对「{reading.analysis.profile.label}」的行动建议。</p>
          <p className="hint">{quota.isVip
            ? '您已是会员，点击下方按钮立即启封。'
            : quota.remaining > 0
              ? `今日尚余 ${quota.remaining} 次免费体验，或开通会员永久不限次。`
              : '今日免费体验已用完，开通会员即可不限次启封。'}</p>
          <button className="btn primary" onClick={openFull}>
            {quota.isVip ? '启 封 完 整 解 卦' : quota.remaining > 0 ? '使用今日免费体验启封' : '开 通 会 员 解 卦'}
          </button>
          {notice && <p className="field-help">{notice}</p>}
        </div>
      ) : (
        <>
          {notice && <p className="field-help">{notice}</p>}
          <div className="pro-layers">
            {reading.sections.map((s, i) => (
              <details className="pro-layer" key={i} open={i < 2}>
                <summary><span className="pro-layer-num">{String(i + 1).padStart(2, '0')}</span><b>{s.title}</b><span className="pro-source">{s.source}</span></summary>
                <div className="pro-section-body">{s.content}</div>
              </details>
            ))}
          </div>
          <div className="pro-timing">
            <b>应期线索：</b>{reading.timing}
          </div>
          <div className="sub-title small">针对「{reading.analysis.profile.label}」的可行建议</div>
          <ol className="plain-list">
            {reading.actions.map((a, i) => <li key={i}>{a}</li>)}
          </ol>
          <p className="disclaimer" style={{ textAlign: 'left', marginTop: 10 }}>{reading.caveat}</p>
        </>
      )}
    </div>
  );
};
