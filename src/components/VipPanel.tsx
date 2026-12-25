import React, { useState } from 'react';
import {
  VIP_PLANS, CONTACT_WECHAT, activateByCode, deactivateMembership,
  getDeepReadQuota, getMembership, getDaysLeft,
} from '../core/membership';

interface Props {
  onMembershipChange: () => void;
}

export const VipPanel: React.FC<Props> = ({ onMembershipChange }) => {
  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const state = getMembership();
  const quota = getDeepReadQuota();
  const daysLeft = getDaysLeft(state);

  const redeem = () => {
    const res = activateByCode(code);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setCode('');
      onMembershipChange();
    }
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback({ ok: true, text: `已复制：${text}` });
    } catch {
      setFeedback({ ok: false, text: `请手动复制：${text}` });
    }
  };

  return (
    <div className="panel">
      <div className="card vip-hero">
        <div className="vip-hero-top">
          <span className="vip-crown">✦</span>
          <div>
            <h2>会员解牌服务</h2>
            <p>解锁全牌阵与完整深度解读</p>
          </div>
          <span className={`vip-status ${state.active ? 'on' : ''}`}>{state.active ? (state.label || '会员生效中') : '未开通'}</span>
        </div>
        <div className="summary-box">
          {state.active ? (
            <>有效期至 <b>{state.expiresAt?.slice(0, 10)}</b>，剩余 <b>{daysLeft}</b> 天 · 深度解牌不限次 · 已解锁凯尔特十字 / 雷诺曼九宫格{state.codeUsed ? ` · 兑换码 ${state.codeUsed}` : ''}。</>
          ) : (
            <>免费用户可查阅全部基础牌义，每日享 <b>{quota.remaining}</b> 次深度解牌体验；开通会员后不限次查看逐位详析、牌间连读与行动清单。</>
          )}
        </div>
        {state.active && (
          <button className="btn tiny ghost" onClick={() => {
            if (confirm('确定退出当前本地会员状态？（不影响已保存记录）')) {
              deactivateMembership();
              setFeedback({ ok: true, text: '已退出会员状态' });
              onMembershipChange();
            }
          }}>退出会员状态</button>
        )}
      </div>

      <div className="card">
        <div className="sub-title">会员权益</div>
        <div className="vip-benefits">
          <div>✦ <b>无限深度解牌</b><small>逐位详析、感情 / 事业分读、元素与明暗平衡</small></div>
          <div>✦ <b>会员专属牌阵</b><small>韦特凯尔特十字（10 张）、雷诺曼三行九宫（9 张）</small></div>
          <div>✦ <b>牌与牌连读</b><small>雷诺曼相邻牌组合、韦特起收束与行动清单</small></div>
          <div>✦ <b>全牌典速查</b><small>标准韦特 78 张、雷诺曼 36 张完整牌义免费开放</small></div>
        </div>
      </div>

      <div className="card">
        <div className="sub-title">开通方案</div>
        <div className="plan-grid">
          {VIP_PLANS.map((p) => (
            <div className={`plan-item ${p.id === 'quarter' ? 'featured' : ''}`} key={p.id}>
              {p.tag && <span className="plan-tag">{p.tag}</span>}
              <b>{p.name}</b>
              <div className="plan-price">{p.price}</div>
              <small>{p.desc}</small>
            </div>
          ))}
        </div>
        <div className="sub-title small">自助兑换码开通</div>
        <div className="action-row">
          <input className="name-input" placeholder="输入兑换码，如 ZHOUYI7DAY" value={code}
            onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') redeem(); }} />
          <button className="btn primary" onClick={redeem}>兑 换 开 通</button>
        </div>
        <p className="hint">演示体验码：<b>ZHOUYI7DAY</b>（7 天体验）；正式发码请通过客服或部署方配置的兑换码表。</p>
        {feedback && <p className={feedback.ok ? 'field-help' : 'field-error'}>{feedback.text}</p>}
      </div>

      <div className="card">
        <div className="sub-title">人工开通与收款</div>
        <p className="hint">选择方案后，添加客服微信并备注「周易命理 + 方案名」，付款后领取一次性开通兑换码。</p>
        <div className="action-row">
          <span className="chip">客服微信：{CONTACT_WECHAT}</span>
          <button className="btn tiny ghost" onClick={() => copy(CONTACT_WECHAT)}>复制微信号</button>
        </div>
        <p className="disclaimer" style={{ textAlign: 'left', marginTop: 12 }}>
          当前为本地兑换码模式：会员状态保存在本机浏览器，跨设备同步、自动收款与防篡改校验需接入云端服务后启用。
        </p>
      </div>
      <p className="disclaimer">※ 会员提供的是象征性文本解牌与牌阵内容服务，不构成现实决策、医疗或投资建议。</p>
    </div>
  );
};
