import React from 'react';
import { YAO_NAMES } from '../core/yijing';

interface Props {
  bits: string;
  movingYaos?: number[];
  label?: string;
  symbol?: string;
  compact?: boolean;
}

/** 六爻卦象图：自下而上 bits[0] 为初爻，画面自上而下显示上爻至初爻 */
export const HexagramView: React.FC<Props> = ({ bits, movingYaos = [], label, symbol, compact = false }) => {
  const lines = [];
  for (let pos = 6; pos >= 1; pos--) {
    const yang = bits[pos - 1] === '1';
    const moving = movingYaos.includes(pos);
    lines.push(
      <div className={`yao-row ${compact ? 'compact' : ''}`} key={pos}>
        {!compact && <span className="yao-name">{YAO_NAMES[pos - 1]}爻</span>}
        <div className="yao-line-wrap">
          {yang ? (
            <div className={`yao-line yang ${moving ? 'moving' : ''}`} />
          ) : (
            <div className="yao-yin">
              <div className={`yao-line yin ${moving ? 'moving' : ''}`} />
              <div className={`yao-line yin ${moving ? 'moving' : ''}`} />
            </div>
          )}
          {moving && <span className={`yao-mark ${yang ? 'laoyang' : 'laoyin'}`}>{yang ? '○' : '×'}</span>}
        </div>
      </div>
    );
  }
  return (
    <div className={`hexagram-box ${compact ? 'compact' : ''}`}>
      <div className="hexagram-figure">{lines}</div>
      {(label || symbol) && (
        <div className="hexagram-caption">
          {symbol && <span className="hexagram-symbol">{symbol}</span>}
          {label && <span>{label}</span>}
        </div>
      )}
    </div>
  );
};
