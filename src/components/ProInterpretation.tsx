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
  liuyao: '六爻摇卦',
  meihua: '梅花易数',
  xiaoliuren: '小六壬',
  bazi: '八字排盘',
  waite: '韦特塔罗',
  lenormand: '雷诺曼',
};

/** 内嵌在各大类结果下：先把卦/牌翻成看得懂的白话结论，再附可展开的典籍依据 */
export const ProInterpretation: React.FC<Props> = ({
  reading, question, onQuestionChange, onOpenVip,
  membershipVersion, castSeq, title, focusLabel,
}) => {
  const quota = useMemo(() => getDeepReadQuota(), [membershipVersion]);
  const [unlocked, setUnlocked] = useState(quota.isVip);
  const [notice, setNotice] = useState('');
  const [showEvidence, setShowEvidence] = useState(false);
  const plain = reading.plain;

  useEffect(() => {
    setUnlocked(quota.isVip);
    setNotice('');
    setShowEvidence(false);
  }, [castSeq, quota.isVip]);

  const openFull = () => {
    const res = consumeDeepRead();
    if (!res.allowed) {
      setNotice(res.message);
      onOpenVip();
      return;
    }
    setUnlocked(true);
    setNotice(res.message || '已启封完整依据');
    saveRecord({
      type: 'pro',
      title: `解卦 · ${reading.analysis.profile.label} · ${(question || reading.analysis.raw).trim().slice(0, 16) || '通盘'}`,
      payload: {
        id: reading.id, method: reading.method, verdict: plain.headline,
        answer: plain.answer, tone: reading.tone, question: question || reading.analysis.raw,
      },
    });
  };

  return (
    <div className="card pro-inline">
      <div className="ornament-line"><span>◆</span></div>
      <div className="card-title">
        <span className="title-mark seal">判</span>
        <h2>{title || '这一卦是什么意思'}</h2>
        <span className="tag">{METHOD_LABEL[reading.method]}</span>
      </div>

      <div className="field">
        <span>写下你要问的那件具体的事（改问题就重解，不用重新起卦）</span>
        <input className="search-input" type="text" maxLength={120}
          placeholder="例如：未来三个月这笔合作款能否按时收回？"
          value={question} onChange={(e) => onQuestionChange(e.target.value)} />
        <div className="matter-grid compact">
          {SAMPLE_QUESTIONS.map((s) => (
            <button key={s.text} type="button" className={`chip-btn ${question === s.text ? 'active' : ''}`}
              onClick={() => onQuestionChange(s.text)}>{s.text}</button>
          ))}
        </div>
        <p className="field-help">下方的结论会跟着输入实时更新；写清「哪件事 + 想要什么结果 + 多久」，答案会更贴合实际。</p>
      </div>

      <div className="pro-plain">
        <div className="pro-echo">{plain.echo}</div>
        <div className="pro-headline">
          <span className="pro-seal">断</span>
          <b>{plain.headline}</b>
          <span className={`tone-badge ${TONE_CLASS[reading.tone]}`}>{reading.tone}</span>
        </div>
        <p className="pro-answer">{plain.answer}</p>

        <div className="sub-title small">为什么这么说</div>
        <ul className="plain-list pro-reasons">
          {plain.reasons.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
        <div className="pro-ifthen">{plain.ifThen}</div>

        <div className="sub-title small">接下来可以这么做</div>
        <ol className="plain-list">
          {plain.nextSteps.map((a, i) => <li key={i}>{a}</li>)}
        </ol>
        <p className="pro-soft">{plain.timing}</p>
        <p className="pro-soft">{plain.backgroundNote}</p>
        <p className="pro-method-note">{plain.methodNote}</p>
      </div>

      {!unlocked ? (
        <div className="vip-lock pro-unlock">
          <div className="vip-lock-badge">✦ 会员专享 · 卦书体例全解</div>
          <p>上面的白话结论已经可以直接看。想核对「这一卦是怎么推出来的」，启封后可展开 {reading.sections.length} 层典籍依据（逐节标注出处）、传统应期线索与完整建议。</p>
          <p className="hint">{quota.isVip
            ? '您已是会员，点击下方按钮立即启封。'
            : quota.remaining > 0
              ? `今日尚余 ${quota.remaining} 次免费体验，或开通会员永久不限次。`
              : '今日免费体验已用完，开通会员即可不限次启封。'}</p>
          <button className="btn primary" onClick={openFull}>
            {quota.isVip ? '启 封 完 整 依 据' : quota.remaining > 0 ? '使用今日免费体验启封' : '开 通 会 员 解 卦'}
          </button>
          {notice && <p className="field-help">{notice}</p>}
        </div>
      ) : (
        <>
          {notice && <p className="field-help">{notice}</p>}
          <div className="pro-evidence-toggle">
            <button className="btn tiny ghost" type="button" onClick={() => setShowEvidence(!showEvidence)}>
              {showEvidence ? '收起推演依据' : `展开推演依据（${reading.sections.length} 层）`}
            </button>
            <span className="hint">想看术语、出处与装卦过程再展开</span>
          </div>
          {showEvidence && (
            <>
              <div className="pro-layers">
                {reading.sections.map((s, i) => (
                  <details className="pro-layer" key={i} open={i < 2}>
                    <summary><span className="pro-layer-num">{String(i + 1).padStart(2, '0')}</span><b>{s.title}</b><span className="pro-source">{s.source}</span></summary>
                    <div className="pro-section-body">{s.content}</div>
                  </details>
                ))}
              </div>
              <div className="pro-timing"><b>传统应期线索：</b>{reading.timing}</div>
              <div className="sub-title small">针对「{reading.analysis.profile.label}」的传统建议</div>
              <ol className="plain-list">
                {reading.actions.map((a, i) => <li key={i}>{a}</li>)}
              </ol>
              <p className="disclaimer" style={{ textAlign: 'left', marginTop: 10 }}>{reading.caveat}</p>
            </>
          )}
        </>
      )}
    </div>
  );
};
