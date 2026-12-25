import React, { useMemo, useState } from 'react';
import { ALL_HEXAGRAMS, getHexagram, type Hexagram } from '../core/yijing';
import { castCoinHexagram } from '../core/meihua';
import { YAO_NAMES } from '../core/yijing';
import { createLiuYaoReading } from '../core/proReading';
import { HexagramView } from './HexagramView';
import { ProInterpretation } from './ProInterpretation';
import { saveRecord } from '../core/storage';

type CoinResult = ReturnType<typeof castCoinHexagram>;

interface Props {
  onSaved?: () => void;
  onOpenVip: () => void;
  membershipVersion: number;
}

export const YijingPanel: React.FC<Props> = ({ onSaved, onOpenVip, membershipVersion }) => {
  const [tab, setTab] = useState<'coin' | 'library'>('coin');
  const [coin, setCoin] = useState<CoinResult | null>(null);
  const [selected, setSelected] = useState<Hexagram>(ALL_HEXAGRAMS[0]);
  const [query, setQuery] = useState('');
  const [question, setQuestion] = useState('');
  const [castSeq, setCastSeq] = useState(0);
  const [castAt, setCastAt] = useState(() => new Date());

  const coinReading = useMemo(
    () => coin ? createLiuYaoReading(question, coin.bits, coin.movingYaos, castAt) : null,
    [coin, question, castAt],
  );
  const libraryReading = useMemo(
    () => createLiuYaoReading(question, selected.id, [], castAt),
    [selected, question, castAt],
  );

  const cast = () => {
    const r = castCoinHexagram();
    const at = new Date();
    setCoin(r);
    setCastAt(at);
    setCastSeq((s) => s + 1);
    saveRecord({
      type: 'yijing',
      title: `六爻摇卦 · ${r.ben.fullName}${r.movingYaos.length ? `（${r.movingYaos.length}爻动）` : '（静卦）'}`,
      payload: { bits: r.bits, movingYaos: r.movingYaos, throws: r.throws, castAt: at.toISOString() },
    });
    onSaved?.();
  };

  const filtered = ALL_HEXAGRAMS.filter((h) =>
    !query.trim() || `${h.order}${h.name}${h.fullName}${h.symbol}${h.guaCi}`.includes(query.trim())
  );

  return (
    <div className="panel">
      <div className="card">
        <div className="card-title">
          <span className="title-mark">贰</span>
          <h2>周易六十四卦</h2>
          <span className="tag">卦辞 · 爻辞 · 象辞</span>
        </div>
        <div className="seg wide">
          <button type="button" className={tab === 'coin' ? 'active' : ''} onClick={() => setTab('coin')}>六爻摇卦</button>
          <button type="button" className={tab === 'library' ? 'active' : ''} onClick={() => setTab('library')}>六十四卦典</button>
        </div>
      </div>

      {tab === 'coin' ? (
        <>
          <div className="card center">
            <div className="taiji-big">☯</div>
            <p className="hint">静心默念所占之事，三枚铜钱连摇六次，自下而上成卦。老阳 ○、老阴 × 为动爻。</p>
            <button className="btn primary big" onClick={cast}>摇 卦 起 六 爻</button>
          </div>
          {coin && (
            <>
              <div className="card">
                <div className="sub-title">本卦与变卦</div>
                <div className="hex-pair">
                  <HexagramView bits={coin.bits} movingYaos={coin.movingYaos} label={`本卦 · ${coin.ben.fullName}`} symbol={coin.ben.symbol} />
                  {coin.movingYaos.length > 0 && (
                    <HexagramView bits={coin.bian.bits} label={`变卦 · ${coin.bian.fullName}`} symbol={coin.bian.symbol} />
                  )}
                </div>
                <div className="summary-box"><b>卦辞：</b>{coin.ben.guaCi}</div>
                <div className="detail-line"><b>大象：</b>{coin.ben.daXiang}</div>
                {coin.movingYaos.length > 0 ? (
                  <div className="detail-line"><b>动爻变卦：</b>{coin.bian.guaCi}</div>
                ) : (
                  <div className="detail-line"><b>静卦：</b>六爻皆静，以本卦卦辞断之。</div>
                )}
              </div>
              <div className="card">
                <div className="sub-title">六爻记录（自下而上）</div>
                <div className="throw-list">
                  {coin.throws.map((t) => (
                    <div className={`throw-row ${t.isChanging ? 'changing' : ''}`} key={t.yao}>
                      <span>{YAO_NAMES[t.yao - 1]}爻</span>
                      <span className="coins">{t.coins.map((c, i) => <i key={i}>{c ? '字' : '背'}</i>)}</span>
                      <span>{t.text}</span>
                    </div>
                  ))}
                </div>
                <div className="sub-title small">动爻爻辞</div>
                {coin.movingYaos.length === 0 ? <p className="hint">无动爻</p> : coin.movingYaos.map((m) => (
                  <div className="yao-ci" key={m}>
                    <b>{YAO_NAMES[m - 1]}爻：</b>{coin.ben.yaoCi[m - 1]}<br />
                    <small>《象》曰：{coin.ben.xiaoXiang[m - 1]}</small>
                  </div>
                ))}
              </div>
              {coinReading && (
                <ProInterpretation
                  reading={coinReading} question={question} onQuestionChange={setQuestion}
                  onOpenVip={onOpenVip} membershipVersion={membershipVersion}
                  castSeq={castSeq} title="这一卦是什么意思"
                />
              )}
            </>
          )}
        </>
      ) : (
        <>
          <div className="card">
            <input className="search-input" placeholder="搜索卦名、卦序、卦辞，如「乾」「泰」「11」" value={query}
              onChange={(e) => setQuery(e.target.value)} />
            <div className="hex-grid">
              {filtered.map((h) => (
                <button key={h.id} className={`hex-item ${selected.id === h.id ? 'active' : ''}`}
                  onClick={() => { setSelected(h); setCastSeq((s) => s + 1); }}>
                  <span className="hex-num">{h.order}</span>
                  <span className="hex-sym">{h.symbol}</span>
                  <span className="hex-name">{h.name}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="hex-detail-head">
              <HexagramView bits={selected.id} label={selected.fullName} symbol={selected.symbol} />
              <div>
                <div className="sub-title">第 {selected.order} 卦 · {selected.fullName}</div>
                <div className="detail-line">上卦：{selected.upper.name}{selected.upper.xiang}（{selected.upper.wuxing}） · 下卦：{selected.lower.name}{selected.lower.xiang}（{selected.lower.wuxing}）</div>
                <div className="summary-box"><b>卦辞：</b>{selected.guaCi}</div>
                <div className="detail-line"><b>大象：</b>{selected.daXiang}</div>
              </div>
            </div>
            <details><summary>彖辞</summary><p className="classic-text">{selected.tuanCi}</p></details>
            <div className="sub-title small">六爻爻辞</div>
            {selected.yaoCi.slice(0, 6).map((ci, i) => (
              <div className="yao-ci" key={i}>
                <b>{YAO_NAMES[i]}爻：</b>{ci}<br />
                <small>《象》曰：{selected.xiaoXiang[i]}</small>
              </div>
            ))}
          </div>
          <ProInterpretation
            reading={libraryReading} question={question} onQuestionChange={setQuestion}
            onOpenVip={onOpenVip} membershipVersion={membershipVersion}
            castSeq={castSeq} title="此卦专业解义"
          />
        </>
      )}
      <p className="disclaimer">※ 六十四卦原文取自开源项目 freizl/yijing（MIT 许可），占断内容仅供文化娱乐参考。</p>
    </div>
  );
};
