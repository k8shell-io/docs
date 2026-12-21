import React, { useEffect, useRef, useState } from 'react';

// Wraps an inline chart SVG whose per-minute hit areas (.hit) carry a <title>
// "minute N: series: value; series: value" and shows it as a tooltip at once,
// instead of the browser's delayed native one.
export default function ChartHover({ children }) {
  const box = useRef(null);
  const [tip, setTip] = useState(null);

  useEffect(() => {
    box.current?.querySelectorAll('.hit').forEach((hit) => {
      const title = hit.querySelector('title');
      if (title) {
        hit.dataset.tip = title.textContent;
        title.remove();
      }
    });
  }, []);

  const move = (e) => {
    const hit = e.target.closest?.('.hit');
    if (!hit?.dataset.tip) {
      setTip(null);
      return;
    }
    const r = box.current.getBoundingClientRect();
    const [head, rest = ''] = hit.dataset.tip.split(/:\s(.*)/s);
    const x = e.clientX - r.left;
    setTip({ head, rows: rest.split(';').map((s) => s.trim()), x, y: e.clientY - r.top, left: x > r.width / 2 });
  };

  return (
    <div ref={box} style={{ position: 'relative' }} onMouseMove={move} onMouseLeave={() => setTip(null)}>
      {children}
      {tip && (
        <div
          style={{
            position: 'absolute',
            top: tip.y + 12,
            ...(tip.left ? { right: `calc(100% - ${tip.x - 12}px)` } : { left: tip.x + 12 }),
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            padding: '6px 10px',
            fontSize: 13,
            lineHeight: 1.5,
            background: 'var(--ifm-background-surface-color)',
            color: 'var(--ifm-font-color-base)',
            border: '1px solid var(--ifm-color-emphasis-300)',
            borderRadius: 6,
            boxShadow: 'var(--ifm-global-shadow-lw)',
            zIndex: 10,
          }}>
          <div style={{ fontWeight: 600 }}>{tip.head.replace(/^minute/, 'Minute')}</div>
          {tip.rows.map((row) => (
            <div key={row}>{row}</div>
          ))}
        </div>
      )}
    </div>
  );
}
