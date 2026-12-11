"use client";

import { useState } from "react";
import { formatCompactRupiah, formatRupiah } from "@/lib/money";
import type { CashFlowPoint } from "@/services/dashboard.service";

const WIDTH = 720;
const HEIGHT = 240;
const PADDING = { top: 16, right: 16, bottom: 32, left: 64 };
const TOOLTIP_WIDTH = 180;
const TOOLTIP_HEIGHT = 74;

function niceCeil(value: number) {
  if (value <= 0) return 1;

  const exponent = Math.floor(Math.log10(value));
  const magnitude = 10 ** exponent;
  const normalized = value / magnitude;
  const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;

  return step * magnitude;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function CashFlowChart({
  data,
  ariaLabel = "Grafik arus kas",
}: {
  data: CashFlowPoint[];
  ariaLabel?: string;
}) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const hasData = data.some((point) => point.income > 0 || point.expense > 0);

  if (!hasData) {
    return (
      <p className="py-10 text-center text-sm text-text-secondary">
        Belum ada pemasukan atau pengeluaran dalam 6 bulan terakhir.
      </p>
    );
  }

  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const maxValue = Math.max(
    1,
    ...data.flatMap((point) => [point.income, point.expense]),
  );
  const scaleMax = niceCeil(maxValue);

  const x = (index: number) =>
    PADDING.left +
    (data.length <= 1 ? plotWidth / 2 : (index * plotWidth) / (data.length - 1));

  const y = (value: number) =>
    PADDING.top + plotHeight - (value / scaleMax) * plotHeight;

  const line = (key: "income" | "expense") =>
    data.map((point, index) => `${x(index)},${y(point[key])}`).join(" ");

  const gridLines = [0, 0.5, 1];

  const bandLeft = (index: number) =>
    index <= 0
      ? PADDING.left
      : (x(index - 1) + x(index)) / 2;

  const bandRight = (index: number) =>
    index >= data.length - 1
      ? WIDTH - PADDING.right
      : (x(index) + x(index + 1)) / 2;

  const hovered = hoverIndex === null ? null : data[hoverIndex];
  const tooltipX = hovered
    ? clamp(
        x(hoverIndex as number) - TOOLTIP_WIDTH / 2,
        PADDING.left,
        WIDTH - PADDING.right - TOOLTIP_WIDTH,
      )
    : 0;
  const tooltipY = hovered
    ? Math.max(
        PADDING.top,
        Math.min(y(hovered.income), y(hovered.expense)) - TOOLTIP_HEIGHT - 10,
      )
    : 0;

  return (
    <div>
      <div className="mb-3 flex items-center gap-4 text-xs text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
          Pemasukan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-danger" aria-hidden="true" />
          Pengeluaran
        </span>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-56 w-full"
        role="img"
        aria-label={ariaLabel}
      >
        {gridLines.map((ratio) => {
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

        <polyline
          points={line("income")}
          fill="none"
          className="stroke-success"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <polyline
          points={line("expense")}
          fill="none"
          className="stroke-danger"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {hovered ? (
          <line
            x1={x(hoverIndex as number)}
            x2={x(hoverIndex as number)}
            y1={PADDING.top}
            y2={PADDING.top + plotHeight}
            className="stroke-border-strong"
            strokeWidth={1}
            strokeDasharray="4 4"
            pointerEvents="none"
          />
        ) : null}

        {data.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle
              cx={x(index)}
              cy={y(point.income)}
              r={hoverIndex === index ? 5 : 3.5}
              className="fill-success"
              pointerEvents="none"
            />
            <circle
              cx={x(index)}
              cy={y(point.expense)}
              r={hoverIndex === index ? 5 : 3.5}
              className="fill-danger"
              pointerEvents="none"
            />
            <text
              x={x(index)}
              y={HEIGHT - 10}
              textAnchor="middle"
              className="fill-text-secondary text-[11px]"
              pointerEvents="none"
            >
              {point.label}
            </text>
            <rect
              x={bandLeft(index)}
              y={PADDING.top}
              width={bandRight(index) - bandLeft(index)}
              height={plotHeight}
              fill="transparent"
              tabIndex={0}
              role="img"
              aria-label={`${point.label}: pemasukan ${formatRupiah(
                point.income,
              )}, pengeluaran ${formatRupiah(point.expense)}`}
              onMouseEnter={() => setHoverIndex(index)}
              onMouseLeave={() => setHoverIndex(null)}
              onFocus={() => setHoverIndex(index)}
              onBlur={() => setHoverIndex(null)}
            />
          </g>
        ))}

        {hovered ? (
          <g pointerEvents="none" aria-hidden="true">
            <rect
              x={tooltipX}
              y={tooltipY}
              width={TOOLTIP_WIDTH}
              height={TOOLTIP_HEIGHT}
              rx={8}
              className="fill-surface stroke-border"
              strokeWidth={1}
            />
            <text
              x={tooltipX + 10}
              y={tooltipY + 19}
              className="fill-text text-[11px] font-semibold"
            >
              {hovered.label}
            </text>
            <text
              x={tooltipX + 10}
              y={tooltipY + 38}
              className="fill-success text-[10px]"
            >
              Pemasukan: {formatRupiah(hovered.income)}
            </text>
            <text
              x={tooltipX + 10}
              y={tooltipY + 55}
              className="fill-danger text-[10px]"
            >
              Pengeluaran: {formatRupiah(hovered.expense)}
            </text>
          </g>
        ) : null}
      </svg>
    </div>
  );
}
