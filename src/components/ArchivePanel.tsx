import React, { useState } from 'react';
import { loadRecords, loadProfiles, deleteRecord, deleteProfile, clearRecords, type DivinationRecord, type BaziProfile } from '../core/storage';
import type { BaziInput } from '../core/bazi';
import { createLiuYaoReading } from '../core/proReading';

/** 把档案里的六爻记录还原成当时的一句话结论，避免只留下一串卦象编码 */
function yijingPlain(payload: unknown): string | null {
  const p = payload as { bits?: string; movingYaos?: number[]; castAt?: string };
  if (!p?.bits || p.bits.length !== 6) return null;
  try {
    const at = p.castAt ? new Date(p.castAt) : new Date();
    const r = createLiuYaoReading('', p.bits, p.movingYaos || [], at);
    return `${r.plain.headline}。${r.plain.answer}`;
  } catch { return null; }
}

const TYPE_LABEL: Record<DivinationRecord['type'], string> = {
  bazi: '八字', xiaoliuren: '小六壬', meihua: '梅花易数', yijing: '六爻卦', tarot: '塔罗', pro: '专业解卦',
};

interface Props {
  onRecordsChange?: () => void;
  onLoadBazi?: (input: BaziInput) => void;
}

function formatProfileDate(p: BaziProfile['input']): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${p.calendar === 'lunar' ? '农历' : '公历'} ${p.year}-${pad(p.month)}-${pad(p.day)} ${pad(p.hour)}:${pad(p.minute ?? 0)} · ${p.gender === 'male' ? '乾造' : '坤造'}`;
}

export const ArchivePanel: React.FC<Props> = ({ onRecordsChange, onLoadBazi }) => {
  const [records, setRecords] = useState<DivinationRecord[]>(loadRecords());
  const [profiles, setProfiles] = useState<BaziProfile[]>(loadProfiles());
  const [filter, setFilter] = useState<'all' | DivinationRecord['type']>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const refresh = () => {
    setRecords(loadRecords());
    setProfiles(loadProfiles());
    onRecordsChange?.();
  };

  const shown = filter === 'all' ? records : records.filter((r) => r.type === filter);

  return (
    <div className="panel">
      <div className="card">
        <div className="card-title">
          <span className="title-mark">陆</span>
          <h2>命笺档案</h2>
          <span className="tag">本地留存</span>
        </div>
        <p className="hint">排盘与占卜记录仅保存在本机浏览器中，不上传服务器，可随时回看与清理。</p>
      </div>

      <div className="card">
        <div className="sub-title">生辰档案</div>
        {profiles.length === 0 ? <p className="hint">尚无生辰档案，可在「八字排盘」中存档。</p> : (
          <div className="profile-list">
            {profiles.map((p) => (
              <div className="profile-item" key={p.id}>
                <div>
                  <b>{p.name}</b>
                  <small>{formatProfileDate(p.input)}</small>
                </div>
                <div className="btn-row">
                  <button className="btn tiny ghost" onClick={() => onLoadBazi?.(p.input)}>载入排盘</button>
                  <button className="btn tiny danger" onClick={() => { deleteProfile(p.id); refresh(); }}>删除</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <div className="sub-title">占卜记录（{records.length}）</div>
        <div className="matter-grid">
          {(['all', 'bazi', 'xiaoliuren', 'meihua', 'yijing', 'tarot', 'pro'] as const).map((k) => (
            <button key={k} className={`chip-btn ${filter === k ? 'active' : ''}`} onClick={() => setFilter(k)}>
              {k === 'all' ? '全部' : TYPE_LABEL[k]}
            </button>
          ))}
        </div>
        {shown.length === 0 ? <p className="hint">暂无记录</p> : (
          <div className="record-list">
            {shown.map((r) => (
              <div className="record-item" key={r.id}>
                <div className="record-head" onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
                  <span className={`record-type t-${r.type}`}>{TYPE_LABEL[r.type]}</span>
                  <div className="record-title"><b>{r.title}</b><small>{r.createdAt}</small></div>
                  <span className="chevron">{expanded === r.id ? '▴' : '▾'}</span>
                </div>
                {expanded === r.id && (
                  <div className="record-body">
                    {r.type === 'bazi' && (r.payload as { result: { summary: string } }).result && (
                      <p>{(r.payload as { result: { summary: string } }).result.summary}</p>
                    )}
                    {r.type === 'xiaoliuren' && (
                      <p>{(r.payload as { synthesis?: string }).synthesis || ''}</p>
                    )}
                    {r.type === 'meihua' && (
                      <p>动爻第 {(r.payload as { movingYao?: number }).movingYao} 爻 · 卦象 {(r.payload as { bits?: string }).bits}</p>
                    )}
                    {r.type === 'yijing' && (
                      <>
                        {yijingPlain(r.payload) && <p className="record-verdict">{yijingPlain(r.payload)}</p>}
                        <p className="record-raw">卦象 {(r.payload as { bits?: string }).bits} · 动爻 {(r.payload as { movingYaos?: number[] }).movingYaos?.join('、') || '无'}</p>
                      </>
                    )}
                    {r.type === 'pro' && (
                      <>
                        {(r.payload as { question?: string }).question && <p><b>所问：</b>{(r.payload as { question?: string }).question}</p>}
                        {(r.payload as { verdict?: string }).verdict && <p className="record-verdict">{(r.payload as { verdict?: string }).verdict}</p>}
                        {(r.payload as { answer?: string }).answer && <p>{(r.payload as { answer?: string }).answer}</p>}
                      </>
                    )}
                    {r.type === 'tarot' && (
                      <>
                        {(r.payload as { question?: string }).question && <p><b>所问：</b>{(r.payload as { question?: string }).question}</p>}
                        {((r.payload as { basicLines?: string[] }).basicLines || []).map((line, i) => <p key={i}>{line}</p>)}
                      </>
                    )}
                    <button className="btn tiny danger" onClick={() => { deleteRecord(r.id); refresh(); }}>删除此条</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {records.length > 0 && (
          <button className="btn tiny ghost" onClick={() => { if (confirm('确定清空所有占卜记录？')) { clearRecords(); refresh(); } }}>清空全部记录</button>
        )}
      </div>
    </div>
  );
};
