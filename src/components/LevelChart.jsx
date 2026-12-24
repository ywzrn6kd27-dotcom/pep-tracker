import React, { useEffect, useRef, useState } from 'react';

const H = 240, LEFT = 34, RIGHT = 8, TOP = 10, BOTTOM = 24;

const short = (date, withYear) => new Date(`${date}T12:00:00`).toLocaleDateString(undefined,
  withYear ? { month: 'short', year: '2-digit' } : { month: 'short', day: 'numeric' });

function niceMax(v) {
  if (!(v > 0)) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 4, 5, 10].map(m => m * p).find(m => m >= v);
}

// Plain SVG: no chart library, sized from its container, tap or drag to pick a day.
export default function LevelChart({ data, series, selectedDate, onSelect }) {
  const box = useRef(null);
  const [width, setWidth] = useState(320);

  useEffect(() => {
    const el = box.current;
    const measure = () => el.clientWidth && setWidth(el.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const plotW = width - LEFT - RIGHT, plotH = H - TOP - BOTTOM;
  const max = niceMax(Math.max(0, ...data.flatMap(d => series.map(s => d[s.name]))));
  const x = i => LEFT + (data.length > 1 ? i / (data.length - 1) : 0.5) * plotW;
  const y = v => TOP + plotH - (v / max) * plotH;
  const selected = data.findIndex(d => d.date === selectedDate);
  const withYear = data.length > 200;
  const tickCount = Math.min(data.length, width < 420 ? 4 : 7);
  const ticks = [...new Set(Array.from({ length: tickCount }, (_, i) =>
    Math.round(i * (data.length - 1) / Math.max(1, tickCount - 1))))];

  const pick = e => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left - LEFT) / plotW;
    const i = Math.round(Math.min(1, Math.max(0, ratio)) * (data.length - 1));
    if (data[i]) onSelect(data[i].date);
  };

  return <div className="level-chart" ref={box}>
    <svg width={width} height={H} role="img" aria-label="Modeled levels over time"
      onPointerDown={pick} onPointerMove={e => (e.pointerType !== 'mouse' || e.buttons) && pick(e)}>
      {[0, 0.25, 0.5, 0.75, 1].map(f => <g key={f}>
        <line x1={LEFT} x2={width - RIGHT} y1={y(max * f)} y2={y(max * f)} stroke="var(--grid)" strokeDasharray="3 4" />
        <text x={LEFT - 6} y={y(max * f) + 3} textAnchor="end">{Number((max * f).toPrecision(3))}</text>
      </g>)}
      {ticks.map((i, n) => <text key={i} x={x(i)} y={H - 6}
        textAnchor={n === 0 ? 'start' : n === ticks.length - 1 ? 'end' : 'middle'}>{short(data[i].date, withYear)}</text>)}
      {series.map(s => {
        const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d[s.name]).toFixed(1)}`).join('');
        return <g key={s.name}>
          <path d={`${line}L${x(data.length - 1)},${y(0)}L${x(0)},${y(0)}Z`} fill={s.color} opacity="0.1" />
          <path d={line} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" />
        </g>;
      })}
      {selected >= 0 && <g>
        <line x1={x(selected)} x2={x(selected)} y1={TOP} y2={TOP + plotH} stroke="var(--muted)" />
        {series.map(s => <circle key={s.name} cx={x(selected)} cy={y(data[selected][s.name])} r="4" fill={s.color} />)}
      </g>}
    </svg>
  </div>;
}
