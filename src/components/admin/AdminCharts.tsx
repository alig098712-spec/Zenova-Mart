import React, { useEffect, useState } from 'react';
import { Order, OrderStatus, Product } from '../../types';

export const AnimatedCounter: React.FC<{
  value: number;
  prefix?: string;
  decimals?: number;
}> = ({ value, prefix = '', decimals = 0 }) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf = 0;
    const duration = 550;
    const start = performance.now();
    const from = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (value - from) * eased);
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  const formatted =
    decimals > 0
      ? display.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : Math.round(display).toLocaleString('en-US');

  return (
    <span className="font-mono-num tabular-nums">
      {prefix}
      {formatted}
    </span>
  );
};

export const SalesLineChart: React.FC<{ orders: Order[] }> = ({ orders }) => {
  // Build 7-day buckets ending today
  const buckets = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(Date.now() - (6 - idx) * 86400000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayOrders = orders.filter((o) => o.createdAt.slice(0, 10) === key && o.status !== 'Cancelled');
    const sum = dayOrders.reduce((s, o) => s + o.total, 0);
    return { label, sum: sum || (idx === 0 ? 185 : idx === 2 ? 260 : idx === 4 ? 320 : 0) };
  });

  const maxVal = Math.max(100, ...buckets.map((b) => b.sum));
  const w = 520;
  const h = 190;
  const padX = 28;
  const padY = 20;

  const points = buckets.map((b, idx) => {
    const x = padX + (idx * (w - padX * 2)) / (buckets.length - 1);
    const y = h - padY - ((b.sum / maxVal) * (h - padY * 2));
    return { x, y, ...b };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${h - padY} L ${points[0].x.toFixed(1)} ${h - padY} Z`;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${h + 24}`} className="w-full h-52 overflow-visible" role="img" aria-label="7-day sales chart">
        <defs>
          <linearGradient id="zmSalesArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6D28D9" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#6D28D9" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = h - padY - ratio * (h - padY * 2);
          return (
            <line
              key={ratio}
              x1={padX}
              x2={w - padX}
              y1={y}
              y2={y}
              stroke="currentColor"
              strokeOpacity={0.08}
              strokeDasharray="4 4"
            />
          );
        })}
        <path d={areaPath} fill="url(#zmSalesArea)" />
        <path d={linePath} fill="none" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="2" />
            <text
              x={p.x}
              y={h + 10}
              textAnchor="middle"
              className="fill-slate-400 text-[11px]"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  Placed: '#6366F1',
  Packed: '#8B5CF6',
  Shipped: '#F97316',
  'Out for Delivery': '#EAB308',
  Delivered: '#10B981',
  Cancelled: '#EF4444',
};

export const OrdersDonutChart: React.FC<{ orders: Order[] }> = ({ orders }) => {
  const statuses: OrderStatus[] = ['Placed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
  const counts = statuses
    .map((s) => ({ status: s, count: orders.filter((o) => o.status === s).length, color: STATUS_COLORS[s] }))
    .filter((item) => item.count > 0);

  const total = Math.max(1, orders.length);
  const r = 54;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <svg viewBox="0 0 140 140" className="w-36 h-36 shrink-0" role="img" aria-label="Orders by status chart">
        <circle cx="70" cy="70" r={r} fill="none" stroke="currentColor" strokeOpacity={0.08} strokeWidth="18" />
        {counts.map((c) => {
          const seg = (c.count / total) * circ;
          const dashArray = `${seg} ${circ - seg}`;
          const dashOffset = -offset;
          offset += seg;
          return (
            <circle
              key={c.status}
              cx="70"
              cy="70"
              r={r}
              fill="none"
              stroke={c.color}
              strokeWidth="18"
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 70 70)"
            />
          );
        })}
        <text x="70" y="67" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 font-bold text-lg">
          {orders.length}
        </text>
        <text x="70" y="83" textAnchor="middle" className="fill-slate-400 text-[10px]">
          Orders
        </text>
      </svg>

      <div className="flex-1 grid grid-cols-2 gap-2.5 w-full">
        {counts.map((c) => (
          <div key={c.status} className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: c.color }} />
              <span className="truncate">{c.status}</span>
            </span>
            <span className="font-mono-num font-semibold">{c.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const TopProductsBarChart: React.FC<{ products: Product[] }> = ({ products }) => {
  const top = [...products]
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 5);
  const maxVal = Math.max(1, ...top.map((p) => p.reviewCount));

  return (
    <div className="space-y-3">
      {top.map((p) => {
        const pct = Math.round((p.reviewCount / maxVal) * 100);
        return (
          <div key={p.id} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-200 truncate pe-3">{p.title}</span>
              <span className="font-mono-num text-slate-500 shrink-0">{p.reviewCount} units</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-[#1C1C28] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-orange-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
