"use client";

import { useState } from "react";
import {
  Monitor,
  Smartphone,
  Tablet,
  type LucideIcon,
} from "lucide-react";
import {
  DemoApp,
  type DemoDevice,
  type DemoPage,
} from "@/components/landing/demo-app";

const DEVICES: { id: DemoDevice; label: string; icon: LucideIcon }[] = [
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

export function DashboardPreview() {
  const [device, setDevice] = useState<DemoDevice>("desktop");
  const [page, setPage] = useState<DemoPage>("dashboard");
  const isMobile = device === "mobile";

  return (
    <div className="card relative overflow-hidden p-4 sm:p-5">
      <div className="relative z-10">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
              Live demo
            </p>
            <p className="mt-0.5 text-base font-semibold text-text">
              Coba dashboardnya langsung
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
            Pilih perangkat, lalu coba menu & fitur di dalamnya
          </span>
        </div>

        <div
          className={`mx-auto mt-4 w-full transition-[max-width] duration-300 ease-out motion-reduce:transition-none ${
            isMobile
              ? "max-w-[20rem]"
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
                  rifintrack.app/{page}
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
              className={`overflow-hidden border border-border bg-background ${
                isMobile ? "rounded-[1.35rem]" : "rounded-xl"
              }`}
            >
              <DemoApp device={device} page={page} onPageChange={setPage} />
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
          Demo interaktif — coba catat transaksi dan pindah halaman. Data
          contoh, bukan data nyata.
        </p>
      </div>
    </div>
  );
}
