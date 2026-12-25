import React, { useMemo, useState } from 'react';
import {
  WAITE_DECK, LENORMAND_DECK, type TarotDeck,
} from '../data/tarot';
import {
  SPREADS, drawReading, getSpread, interpretReading,
  getWaiteCard, getLenormandCard,
  type SpreadId, type TarotReading,
} from '../core/tarot';
import { getDeepReadQuota } from '../core/membership';
import { createTarotReading } from '../core/proReading';
import { ProInterpretation } from './ProInterpretation';
import { saveRecord } from '../core/storage';

interface Props {
  onOpenVip: () => void;
  onSaved?: () => void;
  membershipVersion: number;
}

export const TarotPanel: React.FC<Props> = ({ onOpenVip, onSaved, membershipVersion }) => {
  const [deck, setDeck] = useState<TarotDeck>('waite');
  const [spreadId, setSpreadId] = useState<SpreadId>('three');
  const [question, setQuestion] = useState('');
  const [allowReversed, setAllowReversed] = useState(true);
  const [reading, setReading] = useState<TarotReading | null>(null);
  const [castSeq, setCastSeq] = useState(0);
  const [notice, setNotice] = useState('');
  const [shuffling, setShuffling] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [libraryQuery, setLibraryQuery] = useState('');

  const spread = useMemo(() => getSpread(deck, spreadId), [deck, spreadId]);
  const deckSpreads = useMemo(() => SPREADS.filter((s) => s.deck === deck), [deck]);
  const quota = useMemo(() => getDeepReadQuota(), [membershipVersion]);
  const proReading = useMemo(
    () => reading ? createTarotReading(question, reading.deck, reading.spread.id, allowReversed, reading) : null,
    [reading, question, allowReversed],
  );

  const switchDeck = (next: TarotDeck) => {
    setDeck(next);
    setSpreadId('three');
    setReading(null);
    setNotice('');
  };

  const draw = () => {
    if (spread.memberOnly && !quota.isVip) {
      onOpenVip();
      return;
    }
    setShuffling(true);
    setNotice('');
    window.setTimeout(() => {
      const base = drawReading(deck, spread, question, allowReversed);
      const full = interpretReading(base);
      setReading(full);
      setCastSeq((s) => s + 1);
      setShuffling(false);
      saveRecord({
        type: 'tarot',
        title: `${deck === 'waite' ? '韦特塔罗' : '雷诺曼'} · ${spread.name}${question ? ` · ${question.slice(0, 14)}` : ''}`,
        payload: {
          deck, spreadId: spread.id, spreadName: spread.name, question: full.question,
          drawn: full.drawn, basicLines: full.basicLines,
        },
      });
      onSaved?.();
    }, 420);
  };

  const libraryItems = useMemo(() => {
    const q = libraryQuery.trim().toLowerCase();
    if (deck === 'waite') {
      return WAITE_DECK.filter((c) => !q || `${c.id}${c.name}${c.en}${c.upright.join('')}${c.reversed.join('')}`.toLowerCase().includes(q))
        .map((c) => ({ id: String(c.id), symbol: c.symbol, name: c.name, en: c.en, tag: c.arcana === 'major' ? '大阿卡纳' : '小阿卡纳', text: c.meaningUpright, kw: c.upright.slice(0, 3).join(' · ') }));
    }
    return LENORMAND_DECK.filter((c) => !q || `${c.id}${c.name}${c.en}${c.keywords.join('')}${c.meaning}`.toLowerCase().includes(q))
      .map((c) => ({ id: String(c.id).padStart(2, '0'), symbol: c.symbol, name: c.name, en: c.en, tag: c.polarity === 'light' ? '正面' : c.polarity === 'shadow' ? '需留意' : '中性', text: c.meaning, kw: c.keywords.join(' · ') }));
  }, [deck, libraryQuery]);

  return (
    <div className="panel">
      <div className="card">
        <div className="card-title">
          <span className="title-mark">伍</span>
          <h2>塔罗占卜</h2>
          <span className="tag">标准韦特 78 张 · 雷诺曼 36 张</span>
        </div>
        <p className="hint">静心默念所问之事，选择牌系与牌阵后抽牌；基础牌义免费查阅，完整脉络、连读与行动建议由会员深度解牌呈现。</p>

        <div className="seg wide">
          <button type="button" className={deck === 'waite' ? 'active' : ''} onClick={() => switchDeck('waite')}>
            ✦ 标准韦特（78 张）
          </button>
          <button type="button" className={deck === 'lenormand' ? 'active' : ''} onClick={() => switchDeck('lenormand')}>
            ❀ 雷诺曼（36 张）
          </button>
        </div>

        <div className="field">
          <span>选择牌阵</span>
          <div className="matter-grid">
            {deckSpreads.map((s) => (
              <button key={s.id} type="button"
                className={`chip-btn ${spreadId === s.id ? 'active' : ''}`}
                onClick={() => {
                  setSpreadId(s.id);
                  if (s.memberOnly && !quota.isVip) { setNotice('该牌阵为会员专享，开通后即可使用'); }
                  else setNotice('');
                }}>
                {s.memberOnly && !quota.isVip ? '🔒 ' : ''}{s.name}（{s.count}张）
              </button>
            ))}
          </div>
          <p className="hint">{spread.desc}</p>
        </div>

        <div className="field">
          <span>所问之事（可选，写下具体问题更利于聚焦解读）</span>
          <input className="search-input" type="text" maxLength={80} placeholder="例如：近期事业该如何取舍？"
            value={question} onChange={(e) => setQuestion(e.target.value)} />
        </div>

        {deck === 'waite' && (
          <label className="leap-check">
            <input type="checkbox" checked={allowReversed} onChange={(e) => setAllowReversed(e.target.checked)} />
            <span>启用逆位（正 / 逆位各约 42% 概率）</span>
          </label>
        )}

        <button className="btn primary big" onClick={draw} disabled={shuffling}>
          {shuffling ? '洗牌中…' : spread.memberOnly && !quota.isVip ? '开通会员解锁此牌阵' : '洗 牌 抽 牌'}
        </button>
        {notice && <p className="field-help">{notice}</p>}
        <div className="vip-mini-bar">
          <span>{quota.isVip
            ? `✦ 会员生效中 · 剩余 ${quota.daysLeft} 天 · 深度解牌不限次`
            : `免费用户每日可体验 ${quota.remaining} 次深度解牌`}</span>
          {!quota.isVip && <button className="btn tiny primary" onClick={onOpenVip}>开通会员</button>}
        </div>
      </div>

      {reading && (
        <>
          <div className="card">
            <div className="sub-title">{deck === 'waite' ? '韦特牌阵' : '雷诺曼牌阵'} · {reading.spread.name}</div>
            {reading.question && <div className="detail-line"><b>所问：</b>{reading.question}</div>}
            <div className={`tarot-spread ${reading.drawn.length >= 9 ? 'grid-nine' : reading.drawn.length >= 5 ? 'grid-five' : ''}`}>
              {reading.drawn.map((d) => {
                const isWaite = reading.deck === 'waite';
                const card = isWaite ? getWaiteCard(d.cardId) : getLenormandCard(d.cardId);
                const name = card.name;
                const en = card.en;
                const kw = isWaite
                  ? (d.reversed ? (card as typeof WAITE_DECK[number]).reversed : (card as typeof WAITE_DECK[number]).upright).slice(0, 2).join('·')
                  : (card as typeof LENORMAND_DECK[number]).keywords.slice(0, 2).join('·');
                const symbol = card.symbol;
                return (
                  <div className={`tarot-card ${d.reversed ? 'reversed' : ''}`} key={d.slot}>
                    <div className="tarot-card-head"><small>{d.position}</small></div>
                    <div className="tarot-card-symbol">{symbol}</div>
                    <div className="tarot-card-name">{name}</div>
                    <div className="tarot-card-en">{en}</div>
                    {isWaite && <span className={`tarot-orient ${d.reversed ? 'rev' : ''}`}>{d.reversed ? '逆位' : '正位'}</span>}
                    <div className="tarot-card-kw">{kw}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="sub-title">基础牌义（免费）</div>
            {reading.basicLines.map((line, i) => (
              <div className="summary-box" key={i}>{line}</div>
            ))}
            <div className="summary-box accent"><b>简断：</b>{reading.overall}</div>
          </div>

          {proReading && (
            <ProInterpretation
              reading={proReading} question={question} onQuestionChange={setQuestion}
              onOpenVip={onOpenVip} membershipVersion={membershipVersion}
              castSeq={castSeq} title="这组牌是什么意思"
              focusLabel="问题焦点"
            />
          )}
        </>
      )}

      <div className="card">
        <button className="btn tiny ghost" onClick={() => setShowLibrary(!showLibrary)}>
          {showLibrary ? '收起牌义速查' : `展开${deck === 'waite' ? '标准韦特 78 张' : '雷诺曼 36 张'}牌义速查`}
        </button>
        {showLibrary && (
          <div className="library-box">
            <input className="search-input" placeholder="搜索牌名、编号、关键词" value={libraryQuery}
              onChange={(e) => setLibraryQuery(e.target.value)} />
            <div className="library-list">
              {libraryItems.map((c) => (
                <div className="library-item" key={c.id}>
                  <div className="library-head"><b>{c.symbol} {c.id} {c.name}</b><span className="tag">{c.tag}</span></div>
                  <small>{c.en} · {c.kw}</small>
                  <p>{c.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <p className="disclaimer">※ 塔罗与雷诺曼为西方传统象征卡牌，仅供文化研习与娱乐参考，不构成现实决策建议。</p>
    </div>
  );
};
