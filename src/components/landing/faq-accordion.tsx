"use client";

import { useId, useState } from "react";
import {
  ChevronDown,
  Download,
  PiggyBank,
  ShieldCheck,
  Smartphone,
  Wallet,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { SpotlightCard } from "@/components/motion/spotlight-card";

const FAQS: { icon: LucideIcon; question: string; answer: string }[] = [
  {
    icon: Smartphone,
    question: "Apakah harus memasang aplikasi terlebih dahulu?",
    answer:
      "Tidak wajib. RiFinTrack bisa langsung dibuka lewat browser. Kamu juga bisa memasangnya di layar utama sebagai PWA agar terasa seperti aplikasi biasa.",
  },
  {
    icon: ShieldCheck,
    question: "Apakah data keuangan saya bisa dilihat pengguna lain?",
    answer:
      "Tidak. Semua data keuanganmu tersimpan di akunmu sendiri dan hanya bisa diakses setelah kamu masuk.",
  },
  {
    icon: PiggyBank,
    question: "Apa bedanya anggaran dan tabungan?",
    answer:
      "Anggaran membantu membatasi pengeluaran per kategori pada bulan berjalan. Tabungan adalah tujuan jangka panjang dengan target nominal dan progres yang bisa dipantau.",
  },
  {
    icon: Wallet,
    question: "Apakah saldo awal dihitung sebagai pemasukan?",
    answer:
      "Tidak. Saldo awal hanya memengaruhi saldo rekening dan tidak masuk hitungan pemasukan pada laporan.",
  },
  {
    icon: WifiOff,
    question: "Apakah bisa dipakai tanpa koneksi internet?",
    answer:
      "Bisa. RiFinTrack adalah PWA yang dapat dipasang di perangkat. Transaksi yang dicatat saat offline akan tersinkron otomatis setelah koneksi kembali.",
  },
  {
    icon: Download,
    question: "Bagaimana cara memindahkan data ke perangkat lain?",
    answer:
      "Buka halaman Backup, unduh salinan data keuanganmu, lalu gunakan fitur pulihkan di perangkat tujuan. Data yang ada saat ini akan diganti dengan isi cadangan tersebut.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <div className="space-y-3">
      {FAQS.map(({ icon: Icon, question, answer }, index) => {
        const open = openIndex === index;
        const buttonId = `${baseId}-button-${index}`;
        const panelId = `${baseId}-panel-${index}`;

        return (
          <SpotlightCard
            key={question}
            className={`card overflow-hidden transition-colors duration-200 ${
              open ? "border-primary/40" : ""
            }`}
          >
            <h3 className="relative z-10">
              <button
                type="button"
                id={buttonId}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex(open ? null : index)}
                className="flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-surface-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40 sm:gap-4 sm:px-5"
              >
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${
                    open
                      ? "bg-primary text-white"
                      : "bg-primary-soft text-primary"
                  }`}
                >
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-text-muted">
                    Pertanyaan {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold text-text">
                    {question}
                  </span>
                </span>
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 motion-reduce:transition-none ${
                    open
                      ? "rotate-180 border-primary/30 bg-primary-soft text-primary"
                      : "border-border bg-surface text-text-muted"
                  }`}
                >
                  <ChevronDown
                    className="h-4 w-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!open}
              className={`relative z-10 grid transition-all duration-300 ease-out motion-reduce:transition-none ${
                open
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-4 pb-4 text-sm leading-relaxed text-text-secondary sm:pb-5 sm:pl-[4.75rem] sm:pr-5">
                  {answer}
                </p>
              </div>
            </div>
          </SpotlightCard>
        );
      })}
    </div>
  );
}
