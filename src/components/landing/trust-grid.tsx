import type { ReactNode } from "react";
import {
  ArrowRight,
  CircleCheck,
  Download,
  FileText,
  LockKeyhole,
  ShieldCheck,
  Wallet,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";

type TrustPoint = {
  icon: LucideIcon;
  title: string;
  description: string;
  span: string;
  foot: ReactNode;
};

const TRUST_POINTS: TrustPoint[] = [
  {
    icon: ShieldCheck,
    title: "Data terpisah per akun",
    description:
      "Data keuanganmu hanya bisa diakses dari akunmu sendiri dan tidak tercampur dengan pengguna lain.",
    span: "lg:col-span-7",
    foot: (
      <div className="inline-flex items-center gap-2 self-start rounded-full border border-border bg-surface-muted/70 px-3 py-1.5 text-[11px] font-medium text-text-secondary">
        <LockKeyhole
          className="h-3.5 w-3.5 shrink-0 text-primary"
          aria-hidden="true"
        />
        Datamu hanya terlihat setelah masuk ke akunmu
      </div>
    ),
  },
  {
    icon: Wallet,
    title: "Saldo selalu konsisten",
    description:
      "Saldo rekening diperbarui otomatis setiap transaksi, termasuk koreksi saat transaksi dibatalkan.",
    span: "lg:col-span-5",
    foot: (
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
        <span className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-text-secondary">
          Transaksi dicatat
        </span>
        <ArrowRight
          className="h-3.5 w-3.5 shrink-0 text-text-muted"
          aria-hidden="true"
        />
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-success-soft px-2.5 py-1.5 text-success-text">
          <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Saldo diperbarui
        </span>
      </div>
    ),
  },
  {
    icon: WifiOff,
    title: "Tetap jalan offline",
    description:
      "Saat internet terputus, transaksi disimpan di perangkat lalu terkirim otomatis ketika koneksi kembali.",
    span: "lg:col-span-5",
    foot: (
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-text-secondary">
          <WifiOff
            className="h-3.5 w-3.5 shrink-0 text-warning"
            aria-hidden="true"
          />
          Tersimpan di perangkat
        </span>
        <ArrowRight
          className="h-3.5 w-3.5 shrink-0 text-text-muted"
          aria-hidden="true"
        />
        <span className="rounded-lg bg-success-soft px-2.5 py-1.5 text-success-text">
          Sinkron saat online
        </span>
      </div>
    ),
  },
  {
    icon: Download,
    title: "Bebas diunduh & dicadangkan",
    description:
      "Laporan tersedia dalam CSV, Excel, dan PDF. Seluruh data juga bisa dicadangkan ke satu file.",
    span: "lg:col-span-7",
    foot: (
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
        {["CSV", "Excel", "PDF"].map((format) => (
          <span
            key={format}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-text-secondary"
          >
            <FileText
              className="h-3.5 w-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            {format}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary-soft px-2.5 py-1.5 text-primary">
          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Backup satu file
        </span>
      </div>
    ),
  },
];

export function TrustGrid() {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
      {TRUST_POINTS.map(({ icon: Icon, title, description, span, foot }, index) => (
        <ScrollReveal
          key={title}
          delay={index * 70}
          className={span}
        >
          <SpotlightCard className="card card-hover flex h-full flex-col p-5 sm:p-6">
            <div className="relative z-10 flex h-full flex-col">
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary ring-1 ring-primary/15">
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </span>
                <span className="text-[11px] font-semibold tabular-nums tracking-[0.16em] text-text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-5 text-base font-semibold text-text">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                {description}
              </p>
              <div className="mt-auto pt-5">{foot}</div>
            </div>
          </SpotlightCard>
        </ScrollReveal>
      ))}
    </div>
  );
}
