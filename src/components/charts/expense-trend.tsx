"use client";

import { useState } from "react";
import { formatCompactRupiah, formatRupiah } from "@/lib/money";
import type {
  ExpenseTrend as ExpenseTrendData,
  ExpenseTrendRange,
} from "@/services/dashboard.service";

const WIDTH = 720;
const HEIGHT = 220;
const PADDING = { top: 16, right: 16, bottom: 36, left: 64 };

const TABS: Array<{ key: ExpenseTrendRange; label: string; hint: string }> = [
  { key: "daily", label: "Harian", hint: "7 hari terakhir" },
  { key: "weekly", label: "Mingguan", hint: "8 minggu terakhir" },
  { key: "monthly", label: "Bulanan", hint: "6 bulan terakhir" },
];

function niceCeil(value: number) {
  if (value <= 0) return 1;

  const exponent = Math.floor(Math.log10(value));
  const magnitude = 10 ** exponent;
  const normalized = value / magnitude;
  const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;

  return step * magnitude;
}

export function ExpenseTrend({ data }: { data: ExpenseTrendData }) {
  const [range, setRange] = useState<ExpenseTrendRange>("monthly");
  const activeTab = TABS.find((tab) => tab.key === range) ?? TABS[2];
  const points = data[range];
  const total = points.reduce((sum, point) => sum + point.amount, 0);

  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const maxValue = Math.max(1, ...points.map((point) => point.amount));
  const scaleMax = niceCeil(maxValue);
  const slot = plotWidth / points.length;
  const barWidth = Math.min(48, slot * 0.55);

  const y = (value: number) =>
    PADDING.top + plotHeight - (value / scaleMax) * plotHeight;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-surface-muted p-1">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRange(tab.key)}
              aria-pressed={range === tab.key}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                range === tab.key
                  ? "bg-surface text-text shadow-sm"
                  : "text-text-secondary hover:text-text"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <p className="text-sm text-text-secondary">
          {activeTab.hint} ·{" "}
          <span className="font-semibold text-text">{formatRupiah(total)}</span>
        </p>
      </div>

      {total === 0 ? (
        <p className="py-10 text-center text-sm text-text-secondary">
          Belum ada pengeluaran pada periode ini.
        </p>
      ) : (
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-56 w-full"
          role="img"
          aria-label={`Grafik pengeluaran ${activeTab.label.toLowerCase()}`}
        >
          {[0, 0.5, 1].map((ratio) => {
            const value = scaleMax * ratio;
            const gridY = y(value);
            return (
              <g key={ratio}>
                <line
                  x1={PADDING.left}
                  x2={WIDTH - PADDING.right}
                  y1={gridY}
                  y2={gridY}
                  className="stroke-border"
                  strokeWidth={1}
                />
                <text
                  x={PADDING.left - 8}
                  y={gridY + 4}
                  textAnchor="end"
                  className="fill-text-muted text-[10px]"
                >
                  {formatCompactRupiah(value)}
                </text>
              </g>
            );
          })}

          {points.map((point, index) => {
            const barX =
              PADDING.left + slot * index + (slot - barWidth) / 2;
            const barY = y(point.amount);
            const barHeight = PADDING.top + plotHeight - barY;

            return (
              <g key={`${point.label}-${index}`}>
                <rect
                  x={barX}
                  y={barY}
                  width={barWidth}
                  height={Math.max(barHeight, 0)}
                  rx={3}
                  className="fill-danger"
                >
                  <title>{`${point.label}: ${formatRupiah(point.amount)}`}</title>
                </rect>
                <text
                  x={barX + barWidth / 2}
                  y={HEIGHT - 12}
                  textAnchor="middle"
                  className="fill-text-secondary text-[11px]"
                >
                  {point.label}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
