import React from 'react';
import { TooltipItem } from '../../types';

interface TooltipBoxProps {
  item: TooltipItem | null;
  pos: { x: number; y: number } | null;
}

export const TooltipBox: React.FC<TooltipBoxProps> = ({ item, pos }) => {
  if (!item || !pos) return null;

  return (
    <div
      id="tipBox"
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        width: '320px',
        maxWidth: 'calc(100vw - 24px)',
      }}
      className="transition-opacity duration-150 animate-in fade-in"
    >
      <b>{item.t}</b>
      {item.what && (
        <div>
          <span>คืออะไร</span>
          <p>{item.what}</p>
        </div>
      )}
      {item.where && (
        <div>
          <span>อยู่ที่ไหน</span>
          <p>{item.where}</p>
        </div>
      )}
      {item.how && (
        <div>
          <span>วัดมาอย่างไร</span>
          <p>{item.how}</p>
        </div>
      )}
      {item.use && (
        <div>
          <span>ใช้ทำอะไร</span>
          <p>{item.use}</p>
        </div>
      )}
    </div>
  );
};
