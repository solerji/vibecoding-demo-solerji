import React, { useState } from 'react';
import { BaziPanel } from './components/BaziPanel';
import { YijingPanel } from './components/YijingPanel';
import { XiaoliurenPanel } from './components/XiaoliurenPanel';
import { MeihuaPanel } from './components/MeihuaPanel';
import { TarotPanel } from './components/TarotPanel';
import { VipPanel } from './components/VipPanel';
import { ArchivePanel } from './components/ArchivePanel';
import type { BaziInput } from './core/bazi';

type Tab = 'bazi' | 'yijing' | 'xiaoliuren' | 'meihua' | 'tarot' | 'archive' | 'vip';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'bazi', label: '八字排盘', icon: '☯' },
  { id: 'yijing', label: '六十四卦', icon: '䷀' },
  { id: 'xiaoliuren', label: '小六壬', icon: '✦' },
  { id: 'meihua', label: '梅花易数', icon: '䷽' },
  { id: 'tarot', label: '塔罗占卜', icon: '🃏' },
  { id: 'archive', label: '命笺档案', icon: '卷' },
  { id: 'vip', label: '会员解牌', icon: '♛' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('bazi');
  const [baziInput, setBaziInput] = useState<BaziInput | undefined>(undefined);
  const [baziKey, setBaziKey] = useState(0);
  const [membershipVersion, setMembershipVersion] = useState(0);

  const loadBazi = (input: BaziInput) => {
    setBaziInput(input);
    setBaziKey((k) => k + 1);
    setTab('bazi');
  };

  const refreshMembership = () => setMembershipVersion((v) => v + 1);
  const openVip = () => setTab('vip');

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-cloud" aria-hidden="true" />
        <div className="brand">
          <div className="brand-mark"><span>易</span></div>
          <div>
            <h1>周易命理</h1>
            <p>观象授时 · 明理知机</p>
          </div>
        </div>
        <div className="header-date">
          <span className="header-seal">岁次</span>
          {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </header>

      <nav className="tab-bar">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={`tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}>
            <span className="tab-icon">{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      <main className="main-content">
        {tab === 'bazi' && (
          <BaziPanel key={baziKey} initialInput={baziInput}
            onOpenVip={openVip} membershipVersion={membershipVersion} />
        )}
        {tab === 'yijing' && (
          <YijingPanel onOpenVip={openVip} membershipVersion={membershipVersion} />
        )}
        {tab === 'xiaoliuren' && (
          <XiaoliurenPanel onOpenVip={openVip} membershipVersion={membershipVersion} />
        )}
        {tab === 'meihua' && (
          <MeihuaPanel onOpenVip={openVip} membershipVersion={membershipVersion} />
        )}
        {tab === 'tarot' && (
          <TarotPanel onOpenVip={openVip} membershipVersion={membershipVersion} />
        )}
        {tab === 'archive' && <ArchivePanel onLoadBazi={loadBazi} />}
        {tab === 'vip' && <VipPanel onMembershipChange={refreshMembership} />}
      </main>

      <footer className="app-footer">周易八字命理 · 传统文化研习工具 · 仅供娱乐参考</footer>
    </div>
  );
}
