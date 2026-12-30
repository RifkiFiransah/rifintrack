"use client";

import { useState } from "react";
import {
  ArrowLeftRight,
  LayoutDashboard,
  Menu,
  Monitor,
  PiggyBank,
  Plus,
  Smartphone,
  Tablet,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";
type DeviceId = "desktop" | "tablet" | "mobile";

const DEVICES: { id: DeviceId; label: string; icon: LucideIcon }[] = [
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

const STATS: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  valueTone: string;
  iconTone: string;
}[] = [
  {
    label: "Total saldo",
    value: "Rp24.850.000",
    hint: "3 rekening aktif",
    icon: Wallet,
    valueTone: "text-text",
    iconTone: "bg-primary-soft text-primary",
  },
  {
    label: "Pemasukan",
    value: "+Rp8.500.000",
    hint: "Bulan ini",
    icon: TrendingUp,
    valueTone: "text-success-text",
    iconTone: "bg-success-soft text-success-text",
  },
  {
    label: "Pengeluaran",
    value: "-Rp4.320.000",
    hint: "Bulan ini",
    icon: TrendingDown,
    valueTone: "text-danger",
    iconTone: "bg-danger-soft text-danger",
  },
  {
    label: "Tabungan",
    value: "Rp9.500.000",
    hint: "Total kontribusi",
    icon: PiggyBank,
    valueTone: "text-text",
    iconTone: "bg-primary-soft text-primary",
  },
];

const BUDGETS = [
  { label: "Makan & minum", percent: 68, bar: "w-[68%]", tone: "bg-primary" },
  { label: "Transportasi", percent: 42, bar: "w-[42%]", tone: "bg-primary" },
  { label: "Hiburan", percent: 86, bar: "w-[86%]", tone: "bg-warning" },
];

const TRANSACTIONS: {
  label: string;
  meta: string;
  amount: string;
  tone: string;
  icon: LucideIcon;
  iconTone: string;
}[] = [
  {
    label: "Gaji bulanan",
    meta: "Pemasukan · Bank",
    amount: "+Rp8.500.000",
    tone: "text-success-text",
    icon: TrendingUp,
    iconTone: "bg-success-soft text-success-text",
  },
  {
    label: "Belanja bulanan",
    meta: "Pengeluaran · Makan & minum",
    amount: "-Rp1.240.000",
    tone: "text-danger",
    icon: TrendingDown,
    iconTone: "bg-danger-soft text-danger",
  },
  {
    label: "Transfer ke tabungan",
    meta: "Transfer · Dompet digital",
    amount: "-Rp1.500.000",
    tone: "text-text-secondary",
    icon: PiggyBank,
    iconTone: "bg-primary-soft text-primary",
  },
];

const MONTHS = ["Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const MOBILE_NAV: { label: string; icon: LucideIcon; active?: boolean }[] = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Transaksi", icon: ArrowLeftRight },
  { label: "Anggaran", icon: Target },
  { label: "Lainnya", icon: Menu },
];

export function DashboardPreview() {
  const [device, setDevice] = useState<DeviceId>("desktop");
  const isMobile = device === "mobile";
  const isDesktop = device === "desktop";

  return (
    <div className="card relative overflow-hidden p-4 sm:p-5">
      <div className="relative z-10">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
              Live demo
            </p>
            <p className="mt-0.5 text-base font-semibold text-text">
              Ringkasan bulan ini
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-text-secondary">
            <span className="relative inline-flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-pulse rounded-full bg-success opacity-70 motion-reduce:animate-none" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
            </span>
            Data demo
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Pilih ukuran tampilan pratinjau"
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface-muted p-1"
          >
            {DEVICES.map(({ id, label, icon: Icon }) => {
              const active = device === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDevice(id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                    active
                      ? "bg-surface text-primary shadow-sm"
                      : "text-text-muted hover:text-text"
                  }`}
                >
                  <Icon
                    className="h-3.5 w-3.5"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  {label}
                </button>
              );
            })}
          </div>
          <span className="hidden text-[11px] text-text-muted sm:inline">
            Pilih perangkat untuk ubah tampilan
          </span>
        </div>

        <div
          className={`mx-auto mt-4 w-full transition-[max-width] duration-300 ease-out motion-reduce:transition-none ${
            isMobile
              ? "max-w-[19rem]"
              : device === "tablet"
                ? "max-w-[27rem]"
                : "max-w-none"
          }`}
        >
          <div
            className={`border border-border-strong bg-surface-muted p-2 shadow-card ${
              isMobile ? "rounded-[1.9rem]" : "rounded-2xl"
            }`}
          >
            {isMobile ? (
              <div className="flex items-center justify-between px-3 pb-1.5 pt-0.5 text-[9px] font-semibold text-text-muted">
                <span>09:41</span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-10 rounded-full bg-border-strong"
                />
                <span className="inline-flex items-center gap-1">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-success"
                  />
                  Demo
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-1 pb-2">
                <span className="flex gap-1" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-border-strong" />
                  <span className="h-2 w-2 rounded-full bg-border-strong" />
                  <span className="h-2 w-2 rounded-full bg-border-strong" />
                </span>
                <span className="flex-1 truncate rounded-lg border border-border bg-surface px-2 py-0.5 text-center text-[10px] text-text-muted">
                  rifintrack.app/dashboard
                </span>
                {device === "tablet" ? (
                  <Tablet
                    className="h-3.5 w-3.5 text-text-muted"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
            )}

            <div
              className={`border border-border bg-background p-3 ${
                isMobile ? "rounded-[1.35rem]" : "rounded-xl"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
                    Dashboard
                  </p>
                  <p className="text-sm font-bold tracking-tight text-text">
                    Ringkasan keuangan
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg bg-brand font-semibold text-white shadow-brand ${
                    isMobile
                      ? "px-2 py-1 text-[9px]"
                      : "px-2.5 py-1.5 text-[10px]"
                  }`}
                >
                  <Plus className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                  {isMobile ? "Catat" : "Catat transaksi"}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                {STATS.map(({ label, value, hint, icon: Icon, valueTone, iconTone }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-border bg-surface p-2.5"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] font-medium text-text-muted">
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${iconTone}`}
                      >
                        <Icon
                          className="h-3 w-3"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="truncate">{label}</span>
                    </div>
                    <p
                      className={`mt-2 truncate font-bold tabular-nums ${valueTone} ${
                        isMobile ? "text-xs" : "text-sm"
                      }`}
                    >
                      {value}
                    </p>
                    {!isMobile ? (
                      <p className="mt-0.5 truncate text-[10px] text-text-muted">
                        {hint}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>

              <div
                className={`mt-3 grid gap-2.5 ${
                  isDesktop ? "grid-cols-[1.35fr_1fr]" : "grid-cols-1"
                }`}
              >
                <div className="rounded-xl border border-border bg-surface p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-text">
                        Arus kas
                      </p>
                      <p className="text-[10px] text-text-muted">
                        6 bulan terakhir
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-[9px] text-text-muted">
                      <span className="inline-flex items-center gap-1">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-success"
                        />
                        Masuk
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-danger"
                        />
                        Keluar
                      </span>
                    </div>
                  </div>
                  <svg
                    viewBox="0 0 220 80"
                    className={`mt-2 w-full ${isMobile ? "h-16" : "h-24"}`}
                    role="img"
                    aria-label="Grafik arus kas demo"
                  >
                    {[22, 46, 70].map((y) => (
                      <line
                        key={y}
                        x1="0"
                        x2="220"
                        y1={y}
                        y2={y}
                        className="stroke-border"
                        strokeDasharray="3 5"
                      />
                    ))}
                    <polyline
                      points="4,56 46,48 87,52 129,30 171,38 216,18"
                      fill="none"
                      stroke="var(--color-success)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <polyline
                      points="4,66 46,62 87,52 129,60 171,50 216,54"
                      fill="none"
                      stroke="var(--color-danger)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="mt-1 flex justify-between text-[9px] text-text-muted">
                    {MONTHS.map((month) => (
                      <span key={month}>{month}</span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-surface p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-text">
                      Anggaran
                    </p>
                    <span className="text-[10px] text-text-muted">Des 2026</span>
                  </div>
                  <ul className="mt-2.5 space-y-2.5">
                    {BUDGETS.map((item) => (
                      <li key={item.label}>
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="truncate text-text-secondary">
                            {item.label}
                          </span>
                          <span
                            className={`font-semibold tabular-nums ${
                              item.percent >= 85
                                ? "text-warning-text"
                                : "text-text"
                            }`}
                          >
                            {item.percent}%
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                          <div
                            className={`h-full rounded-full ${item.bar} ${item.tone}`}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-2.5 rounded-xl border border-border bg-surface p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold text-text">
                    Transaksi terbaru
                  </p>
                  <span className="text-[10px] font-medium text-primary">
                    Lihat semua
                  </span>
                </div>
                <ul className="mt-1 divide-y divide-border">
                  {(isMobile ? TRANSACTIONS.slice(0, 2) : TRANSACTIONS).map(
                    ({ label, meta, amount, tone, icon: Icon, iconTone }) => (
                      <li
                        key={label}
                        className="flex items-center justify-between gap-2 py-2 last:pb-0"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${iconTone}`}
                          >
                            <Icon
                              className="h-3 w-3"
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-medium text-text">
                              {label}
                            </p>
                            <p className="truncate text-[9px] text-text-muted">
                              {meta}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 text-[10px] font-semibold tabular-nums ${tone}`}
                        >
                          {amount}
                        </span>
                      </li>
                    ),
                  )}
                </ul>
              </div>

              {isMobile ? (
                <div className="mt-3 flex items-center justify-around border-t border-border pt-2.5">
                  {MOBILE_NAV.map(({ label, icon: Icon, active }) => (
                    <span
                      key={label}
                      className={`flex flex-col items-center gap-1 text-[9px] font-medium ${
                        active ? "text-primary" : "text-text-muted"
                      }`}
                    >
                      <span
                        className={`inline-flex h-6 w-7 items-center justify-center rounded-lg ${
                          active ? "bg-primary-soft" : ""
                        }`}
                      >
                        <Icon
                          className="h-3.5 w-3.5"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      </span>
                      {label}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            {isMobile ? (
              <div
                aria-hidden="true"
                className="mx-auto mb-0.5 mt-1.5 h-1 w-16 rounded-full bg-border-strong"
              />
            ) : null}
          </div>
        </div>

        <p className="mt-3 text-center text-[11px] text-text-muted">
          Demo dashboard RiFinTrack — data contoh, bukan data nyata.
        </p>
      </div>
    </div>
  );
}
