import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  ChartColumn,
  ChevronDown,
  CircleCheck,
  ClipboardList,
  Download,
  FileText,
  Landmark,
  Lightbulb,
  PiggyBank,
  Repeat,
  ShieldCheck,
  Tags,
  Target,
  Wallet,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { BackToTop } from "@/components/motion/back-to-top";
import { Magnetic } from "@/components/motion/magnetic";
import { Parallax } from "@/components/motion/parallax";
import { PinnedHorizontal } from "@/components/motion/pinned-horizontal";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { TiltCard } from "@/components/motion/tilt-card";
import { Typewriter } from "@/components/motion/typewriter";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { buttonClassName } from "@/components/ui/button";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: {
    absolute: "RiFinTrack — Catat, anggarkan, dan pahami keuanganmu",
  },
  description:
    "RiFinTrack adalah aplikasi keuangan pribadi untuk mencatat transaksi, mengelola rekening, menyusun anggaran, memantau tabungan, dan membaca laporan keuangan dari satu tempat.",
};

const HERO_TYPED_WORDS = [
  "tenang.",
  "terarah.",
  "terkendali.",
  "tercatat rapi.",
];

const NAV_LINKS = [
  { href: "#layanan", label: "Layanan" },
  { href: "#alur", label: "Cara kerja" },
  { href: "#keamanan", label: "Data & privasi" },
  { href: "#faq", label: "FAQ" },
];

const FACTS: {
  icon: LucideIcon;
  value: string;
  label: string;
  detail: string;
}[] = [
  {
    icon: Tags,
    value: "16",
    label: "Kategori bawaan siap pakai",
    detail: "11 kategori pengeluaran dan 5 kategori pemasukan.",
  },
  {
    icon: ChartColumn,
    value: "4",
    label: "Periode laporan keuangan",
    detail: "Laporan harian, mingguan, bulanan, dan tahunan.",
  },
  {
    icon: FileText,
    value: "3",
    label: "Format ekspor laporan",
    detail: "Unduh sebagai CSV, Excel, atau PDF.",
  },
  {
    icon: WifiOff,
    value: "PWA",
    label: "Bisa dipasang & dipakai offline",
    detail: "Catat transaksi tanpa internet, sinkron otomatis.",
  },
];

type Feature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

type Service = Feature & {
  points: string[];
};

const SERVICES: Service[] = [
  {
    icon: ArrowLeftRight,
    title: "Pencatatan transaksi",
    description:
      "Catat setiap uang masuk dan keluar dalam hitungan detik, lengkap dengan konteksnya.",
    points: [
      "Pemasukan, pengeluaran, dan transfer antarrekening",
      "Deskripsi, kategori, akun, dan tanggal transaksi",
      "Filter periode, tipe, kategori, akun, serta pencarian",
    ],
  },
  {
    icon: Landmark,
    title: "Rekening & dompet digital",
    description:
      "Pantau semua sumber dana dalam satu daftar dengan saldo yang selalu sesuai mutasi.",
    points: [
      "Rekening bank, e-wallet, dan uang tunai",
      "Saldo menyesuaikan otomatis setiap transaksi",
      "Riwayat mutasi per rekening dan arsip akun",
    ],
  },
  {
    icon: Target,
    title: "Anggaran bulanan",
    description:
      "Kendalikan pengeluaran per kategori sebelum melewati batas yang kamu tetapkan.",
    points: [
      "Batas pengeluaran per kategori setiap bulan",
      "Status aman, hampir habis, dan melewati batas",
      "Salin anggaran dari bulan sebelumnya",
    ],
  },
  {
    icon: PiggyBank,
    title: "Tabungan & dana darurat",
    description:
      "Pisahkan tujuan finansial dan lihat progresnya bertambah dari waktu ke waktu.",
    points: [
      "Target nominal dan tenggat untuk setiap tujuan",
      "Catat kontribusi maupun penarikan dana",
      "Progres serta estimasi pencapaian otomatis",
    ],
  },
  {
    icon: Repeat,
    title: "Transaksi rutin",
    description:
      "Jadwalkan tagihan dan pemasukan berulang agar tidak ada yang terlewat.",
    points: [
      "Frekuensi harian, mingguan, bulanan, dan tahunan",
      "Pengingat saat jadwal jatuh tempo",
      "Transaksi diposting setelah kamu konfirmasi",
    ],
  },
  {
    icon: ClipboardList,
    title: "Rencana bulanan",
    description:
      "Susun rencana pemasukan dan pengeluaran sebelum bulan berjalan dimulai.",
    points: [
      "Bagian rencana yang bisa disesuaikan kebutuhan",
      "Total dan sisa uang dihitung otomatis",
      "Evaluasi pos mana yang perlu disesuaikan",
    ],
  },
  {
    icon: ChartColumn,
    title: "Laporan keuangan",
    description:
      "Pahami pola keuanganmu lewat laporan yang bisa dibandingkan dan diekspor.",
    points: [
      "Periode harian, mingguan, bulanan, tahunan",
      "Grafik arus kas dan pengeluaran per kategori",
      "Bandingkan antarperiode, ekspor CSV, Excel, PDF",
    ],
  },
  {
    icon: Lightbulb,
    title: "Insight & notifikasi",
    description:
      "Dapatkan ringkasan bermakna dan pengingat tepat waktu tanpa harus menghitung manual.",
    points: [
      "Analisis pengeluaran terbesar dan rasio tabungan",
      "Peringatan anggaran dan pengingat jatuh tempo",
      "Rekomendasi berdasarkan data transaksimu",
    ],
  },
  {
    icon: Tags,
    title: "Kategori fleksibel",
    description:
      "Kelompokkan transaksi dengan kategori bawaan atau buatan sendiri.",
    points: [
      "16 kategori bawaan: 11 pengeluaran, 5 pemasukan",
      "Tambah kategori pemasukan atau pengeluaran baru",
      "Arsipkan kategori tanpa menghapus riwayat",
    ],
  },
  {
    icon: Download,
    title: "Backup & restore",
    description:
      "Data keuanganmu selalu bisa dibawa dan diamankan atas kendalimu sendiri.",
    points: [
      "Unduh seluruh data keuangan ke satu file",
      "Pulihkan saat berpindah perangkat",
      "Salinan cadangan bisa disimpan di mana pun",
    ],
  },
  {
    icon: WifiOff,
    title: "Offline & PWA",
    description:
      "Pakai RiFinTrack seperti aplikasi biasa, tetap jalan saat internet terputus.",
    points: [
      "Pasang di layar utama ponsel maupun desktop",
      "Tetap catat transaksi dalam kondisi offline",
      "Sinkronisasi otomatis saat koneksi kembali",
    ],
  },
];

const STEPS: Feature[] = [
  {
    icon: Wallet,
    title: "Siapkan rekening",
    description:
      "Daftarkan bank, e-wallet, atau tunai beserta saldo awal sesuai kondisi sebenarnya.",
  },
  {
    icon: ArrowLeftRight,
    title: "Catat transaksi",
    description:
      "Input pemasukan, pengeluaran, dan transfer. Tetap bisa dilakukan saat offline.",
  },
  {
    icon: Target,
    title: "Atur anggaran & tabungan",
    description:
      "Tetapkan batas pengeluaran bulanan dan target tabungan yang progresnya terlihat otomatis.",
  },
  {
    icon: Repeat,
    title: "Otomasi & pengingat",
    description:
      "Jadwalkan transaksi rutin dan terima notifikasi jatuh tempo atau limit yang mendekati batas.",
  },
  {
    icon: FileText,
    title: "Evaluasi & laporan",
    description:
      "Susun rencana bulanan, tinjau laporan, lalu ekspor ke CSV, Excel, atau PDF.",
  },
];

const TRUST_POINTS: Feature[] = [
  {
    icon: ShieldCheck,
    title: "Data terpisah per akun",
    description:
      "Data keuanganmu hanya bisa diakses dari akunmu sendiri dan tidak tercampur dengan pengguna lain.",
  },
  {
    icon: Wallet,
    title: "Saldo selalu konsisten",
    description:
      "Saldo rekening diperbarui otomatis setiap transaksi, termasuk koreksi saat transaksi dibatalkan.",
  },
  {
    icon: WifiOff,
    title: "Tetap jalan offline",
    description:
      "Saat internet terputus, transaksi disimpan di perangkat lalu terkirim otomatis ketika koneksi kembali.",
  },
  {
    icon: Download,
    title: "Bebas diunduh & dicadangkan",
    description:
      "Laporan tersedia dalam CSV, Excel, dan PDF. Seluruh data juga bisa dicadangkan ke satu file.",
  },
];

const FAQ = [
  {
    question: "Apakah harus memasang aplikasi terlebih dahulu?",
    answer:
      "Tidak wajib. RiFinTrack bisa langsung dibuka lewat browser. Kamu juga bisa memasangnya di layar utama sebagai PWA agar terasa seperti aplikasi biasa.",
  },
  {
    question: "Apakah data keuangan saya bisa dilihat pengguna lain?",
    answer:
      "Tidak. Semua data keuanganmu tersimpan di akunmu sendiri dan hanya bisa diakses setelah kamu masuk.",
  },
  {
    question: "Apa bedanya anggaran dan tabungan?",
    answer:
      "Anggaran membantu membatasi pengeluaran per kategori pada bulan berjalan. Tabungan adalah tujuan jangka panjang dengan target nominal dan progres yang bisa dipantau.",
  },
  {
    question: "Apakah saldo awal dihitung sebagai pemasukan?",
    answer:
      "Tidak. Saldo awal hanya memengaruhi saldo rekening dan tidak masuk hitungan pemasukan pada laporan.",
  },
  {
    question: "Apakah bisa dipakai tanpa koneksi internet?",
    answer:
      "Bisa. RiFinTrack adalah PWA yang dapat dipasang di perangkat. Transaksi yang dicatat saat offline akan tersinkron otomatis setelah koneksi kembali.",
  },
  {
    question: "Bagaimana cara memindahkan data ke perangkat lain?",
    answer:
      "Buka halaman Backup, unduh salinan data keuanganmu, lalu gunakan fitur pulihkan di perangkat tujuan. Data yang ada saat ini akan diganti dengan isi cadangan tersebut.",
  },
];

const PREVIEW_BUDGETS = [
  { label: "Makan & minum", percent: 68, bar: "w-[68%]", tone: "bg-primary" },
  { label: "Transportasi", percent: 42, bar: "w-[42%]", tone: "bg-primary" },
  { label: "Hiburan", percent: 86, bar: "w-[86%]", tone: "bg-warning" },
];

const PREVIEW_TRANSACTIONS = [
  { label: "Gaji bulanan", meta: "Pemasukan · Bank", amount: "+Rp8.500.000", tone: "text-success-text" },
  { label: "Belanja bulanan", meta: "Pengeluaran · Makan & minum", amount: "-Rp1.240.000", tone: "text-danger" },
  { label: "Transfer ke tabungan", meta: "Transfer · Dompet digital", amount: "-Rp1.500.000", tone: "text-text-secondary" },
];

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <ScrollReveal>
      <div className="max-w-3xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
          {eyebrow}
        </p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-text sm:text-3xl">
          {title}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-text-secondary sm:text-base">
          {description}
        </p>
      </div>
    </ScrollReveal>
  );
}

export default async function Home() {
  const session = await getSession();
  const year = new Date().getFullYear();

  return (
    <div className="min-h-dvh">
      <ScrollProgress />

      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <span className="bg-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-brand">
              <Wallet className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-semibold tracking-tight text-text">
                RiFinTrack
              </span>
              <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-text-muted sm:block">
                Personal finance
              </span>
            </span>
          </Link>

          <nav
            aria-label="Navigasi halaman"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition hover:bg-surface-muted hover:text-text"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            {session ? (
              <Link href="/dashboard" className={buttonClassName()}>
                Buka dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden h-10 items-center justify-center rounded-xl px-3 text-sm font-semibold text-text-secondary transition hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:inline-flex"
                >
                  Masuk
                </Link>
                <Link href="/register" className={buttonClassName()}>
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>

        <nav
          aria-label="Navigasi bagian halaman"
          className="flex gap-1 overflow-x-auto border-t border-border/60 px-4 py-2 lg:hidden"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-text-secondary transition hover:bg-surface-muted hover:text-text"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <main>
        <section className="relative isolate w-full overflow-hidden">
          <Parallax
            speed={0.16}
            className="pointer-events-none absolute -left-24 -top-24 -z-10"
          >
            <div
              aria-hidden="true"
              className="h-80 w-80 rounded-full bg-primary-soft/60 blur-3xl"
            />
          </Parallax>
          <Parallax
            speed={-0.1}
            className="pointer-events-none absolute -bottom-16 -right-16 -z-10"
          >
            <div
              aria-hidden="true"
              className="h-80 w-80 rounded-full bg-accent-soft/50 blur-3xl"
            />
          </Parallax>

          <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-14 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pt-20">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                Personal finance management
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-secondary">
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                Bisa dipakai offline
              </span>
            </div>

            <h1 className="mt-5 max-w-xl text-3xl font-bold leading-tight tracking-tight text-text sm:text-4xl lg:text-[2.6rem]">
              Kelola uangmu dengan{" "}
              <span className="sr-only">
                tenang, terarah, terkendali, dan tercatat rapi.
              </span>
              <span aria-hidden="true" className="mt-1 block text-primary">
                <Typewriter words={HERO_TYPED_WORDS} />
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-text-secondary">
              RiFinTrack menyatukan pencatatan transaksi, rekening, anggaran,
              tabungan, rencana bulanan, dan laporan keuangan dalam satu
              aplikasi. Catat sekali, sisanya otomatis mengikuti.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {session ? (
                <Magnetic>
                  <Link
                    href="/dashboard"
                    className={buttonClassName({ size: "lg" })}
                  >
                    Buka dashboard
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Magnetic>
              ) : (
                <>
                  <Magnetic>
                    <Link
                      href="/register"
                      className={buttonClassName({ size: "lg" })}
                    >
                      Mulai sekarang
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Magnetic>
                  <Link
                    href="/login"
                    className="inline-flex h-12 items-center justify-center rounded-xl border border-border bg-surface px-5 text-sm font-semibold text-text shadow-sm transition hover:-translate-y-0.5 hover:border-border-strong hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    Masuk ke akun
                  </Link>
                </>
              )}
            </div>

            <ul className="mt-7 grid gap-2.5 text-sm text-text-secondary sm:grid-cols-2">
              {[
                "Data keuangan terpisah per akun",
                "Saldo dan laporan selalu sinkron",
                "Ekspor CSV, Excel, dan PDF",
                "Pasang seperti aplikasi di perangkat",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CircleCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-success"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <Parallax speed={0.05}>
            <TiltCard
              role="img"
              aria-label="Ilustrasi tampilan dashboard RiFinTrack berisi ringkasan saldo, pemasukan, pengeluaran, progres anggaran, dan transaksi terbaru."
              className="card relative overflow-hidden p-5 sm:p-6"
            >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary-soft/70 blur-2xl"
            />
            <div className="relative">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                    Contoh tampilan
                  </p>
                  <p className="mt-0.5 text-base font-semibold text-text">
                    Ringkasan bulan ini
                  </p>
                </div>
                <span className="rounded-full border border-border bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-text-secondary">
                  Desember 2026
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-surface p-3.5">
                  <p className="text-[11px] font-medium text-text-muted">
                    Total saldo
                  </p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-text sm:text-xl">
                    Rp24.850.000
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface p-3.5">
                  <p className="text-[11px] font-medium text-text-muted">
                    Tabungan
                  </p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-text sm:text-xl">
                    Rp9.500.000
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface p-3.5">
                  <p className="text-[11px] font-medium text-text-muted">
                    Pemasukan
                  </p>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-success-text sm:text-base">
                    +Rp8.500.000
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface p-3.5">
                  <p className="text-[11px] font-medium text-text-muted">
                    Pengeluaran
                  </p>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-danger sm:text-base">
                    -Rp4.320.000
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-border bg-surface p-4">
                <p className="text-xs font-semibold text-text">
                  Anggaran bulan ini
                </p>
                <ul className="mt-3 space-y-3">
                  {PREVIEW_BUDGETS.map((item) => (
                    <li key={item.label}>
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="text-text-secondary">{item.label}</span>
                        <span className="font-semibold tabular-nums text-text">
                          {item.percent}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className={`h-full rounded-full ${item.bar} ${item.tone}`}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 rounded-xl border border-border bg-surface p-4">
                <p className="text-xs font-semibold text-text">
                  Transaksi terbaru
                </p>
                <ul className="mt-2 divide-y divide-border">
                  {PREVIEW_TRANSACTIONS.map((item) => (
                    <li
                      key={item.label}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-text">
                          {item.label}
                        </p>
                        <p className="truncate text-[11px] text-text-muted">
                          {item.meta}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-xs font-semibold tabular-nums ${item.tone}`}
                      >
                        {item.amount}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-3 text-center text-[11px] text-text-muted">
                Ilustrasi tampilan dashboard RiFinTrack
              </p>
            </div>
            </TiltCard>
          </Parallax>
          </div>
        </section>

        <section
          aria-label="Ringkasan kemampuan RiFinTrack"
          className="border-y border-border/70 bg-surface/60"
        >
          <ScrollReveal delay={60}>
            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-4 py-8 sm:grid-cols-2 sm:px-6 sm:py-10 lg:grid-cols-4">
              {FACTS.map(({ icon: Icon, value, label, detail }, index) => (
                <TiltCard key={label} className="card flex flex-col p-5">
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
                  <p className="mt-5 text-3xl font-bold leading-none tracking-tight text-text tabular-nums">
                    {value}
                  </p>
                  <p className="mt-2.5 text-sm font-semibold text-text">
                    {label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                    {detail}
                  </p>
                </TiltCard>
              ))}
            </div>
          </ScrollReveal>
        </section>

        <section
          id="layanan"
          className="mx-auto w-full max-w-6xl scroll-mt-28 px-4 py-14 sm:px-6 sm:py-20"
        >
          <SectionHeading
            eyebrow="Layanan"
            title="Semua yang kamu butuhkan untuk mengelola keuangan pribadi"
            description="Dari mencatat pengeluaran harian sampai menyusun laporan tahunan. Setiap layanan saling terhubung, jadi data yang kamu input sekali langsung memperbarui saldo, anggaran, tabungan, notifikasi, dan laporan."
          />

          <ScrollReveal delay={80}>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map(({ icon: Icon, title, description, points }) => (
                <TiltCard key={title} className="card flex flex-col p-5">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <Icon
                        className="h-5 w-5"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </span>
                    <h3 className="text-sm font-semibold text-text">{title}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                    {description}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-border/70 pt-4">
                    {points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs leading-relaxed text-text-secondary"
                      >
                        <CircleCheck
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        {point}
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              ))}
            </div>
          </ScrollReveal>
        </section>

        <PinnedHorizontal
          id="alur"
          className="border-y border-border/70 bg-surface/50"
          header={
            <SectionHeading
              eyebrow="Cara kerja"
              title="Alur mudah memakai RiFinTrack"
              description="Mulai dari menyiapkan rekening, mencatat transaksi, lalu meninjau laporan. Kamu tidak harus menyelesaikan semuanya sekaligus; mulai dari kebutuhan yang paling mendesak."
            />
          }
          footer={
            <div className="rounded-2xl border border-border bg-surface px-4 py-4 sm:px-5">
              <p className="text-xs leading-relaxed text-text-secondary sm:text-sm">
                Setiap transaksi yang kamu catat langsung memperbarui saldo
                rekening, anggaran, tabungan, notifikasi, hingga laporan. Cukup
                catat sekali, sisanya otomatis mengikuti.
              </p>
            </div>
          }
        >
          {STEPS.map(({ icon: Icon, title, description }, index) => (
            <SpotlightCard
              key={title}
              className="card flex w-[min(82vw,21rem)] shrink-0 snap-start flex-col p-5 lg:w-[24rem] lg:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">
                  Langkah {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-5 text-base font-semibold text-text">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                {description}
              </p>
            </SpotlightCard>
          ))}

          <SpotlightCard className="card flex w-[min(82vw,21rem)] shrink-0 snap-start flex-col justify-between p-5 lg:w-[24rem] lg:p-6">
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-success-soft text-success-text">
                <CircleCheck
                  className="h-5 w-5"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </span>
              <h3 className="mt-5 text-base font-semibold text-text">
                Siap mulai mencatat?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Buat akun, siapkan rekening pertama, lalu catat satu transaksi
                hari ini. Perkembanganmu bisa ditinjau kapan pun lewat dashboard
                dan laporan.
              </p>
            </div>
            <div className="mt-6">
              <Magnetic>
                <Link
                  href={session ? "/transactions" : "/register"}
                  className={buttonClassName()}
                >
                  {session ? "Catat transaksi" : "Mulai sekarang"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Magnetic>
            </div>
          </SpotlightCard>
        </PinnedHorizontal>

        <section
          id="keamanan"
          className="mx-auto w-full max-w-6xl scroll-mt-28 px-4 py-14 sm:px-6 sm:py-20"
        >
          <SectionHeading
            eyebrow="Data & privasi"
            title="Catatan keuanganmu tetap privat dan mudah dipindahkan"
            description="RiFinTrack dirancang agar datamu rapi, aman, dan tetap bisa kamu akses kapan pun dibutuhkan."
          />

          <ScrollReveal delay={80}>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {TRUST_POINTS.map(({ icon: Icon, title, description }) => (
                <SpotlightCard
                  key={title}
                  className="card flex items-start gap-4 p-5"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon
                      className="h-5 w-5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-text">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                      {description}
                    </p>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </ScrollReveal>
        </section>

        <section
          id="faq"
          className="mx-auto w-full max-w-6xl scroll-mt-28 px-4 pb-14 sm:px-6 sm:pb-20"
        >
          <SectionHeading
            eyebrow="FAQ"
            title="Pertanyaan yang sering muncul"
            description="Belum menemukan jawaban yang kamu cari? Daftar dan jelajahi sendiri seluruh layanan RiFinTrack."
          />

          <ScrollReveal delay={80}>
            <div className="mt-8 space-y-2.5">
              {FAQ.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-xl border border-border bg-surface px-4 py-3 shadow-card open:border-border-strong sm:px-5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-text [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <ChevronDown
                      className="h-4 w-4 shrink-0 text-text-muted transition group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </ScrollReveal>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20">
          <ScrollReveal>
            <SpotlightCard className="card relative overflow-hidden p-6 sm:p-9">
              <Parallax
                speed={0.18}
                className="pointer-events-none absolute -right-20 -top-20"
              >
                <div
                  aria-hidden="true"
                  className="h-56 w-56 rounded-full bg-primary-soft/80 blur-2xl"
                />
              </Parallax>
              <Parallax
                speed={-0.12}
                className="pointer-events-none absolute -bottom-24 -left-16"
              >
                <div
                  aria-hidden="true"
                  className="h-56 w-56 rounded-full bg-accent-soft/60 blur-2xl"
                />
              </Parallax>
              <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                    Mulai hari ini
                  </p>
                  <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-text sm:text-3xl">
                    Siap membuat keuanganmu lebih terarah?
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
                    Buat akun, siapkan rekening pertama, lalu catat satu
                    transaksi hari ini. Tinjau perkembanganmu setiap minggu
                    lewat dashboard dan laporan.
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-3">
                  {session ? (
                    <Magnetic>
                      <Link
                        href="/dashboard"
                        className={buttonClassName({ size: "lg" })}
                      >
                        Buka dashboard
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </Magnetic>
                  ) : (
                    <>
                      <Magnetic>
                        <Link
                          href="/register"
                          className={buttonClassName({ size: "lg" })}
                        >
                          Buat akun
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </Magnetic>
                      <Link
                        href="/login"
                        className="inline-flex h-12 items-center justify-center rounded-xl border border-border bg-surface px-5 text-sm font-semibold text-text shadow-sm transition hover:-translate-y-0.5 hover:border-border-strong hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        Sudah punya akun? Masuk
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </SpotlightCard>
          </ScrollReveal>
        </section>
      </main>

      <footer className="border-t border-border/70 bg-surface/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-3">
              <span className="bg-brand flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-brand">
                <Wallet className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="text-base font-semibold tracking-tight text-text">
                RiFinTrack
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              Aplikasi keuangan pribadi untuk mencatat, menganggarkan,
              menabung, dan memahami ke mana uangmu pergi.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-12">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">
                Jelajahi
              </p>
              <ul className="mt-3 space-y-2">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-sm text-text-secondary transition hover:text-primary"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">
                Akun
              </p>
              <ul className="mt-3 space-y-2">
                {session ? (
                  <li>
                    <Link
                      href="/dashboard"
                      className="text-sm text-text-secondary transition hover:text-primary"
                    >
                      Dashboard
                    </Link>
                  </li>
                ) : (
                  <>
                    <li>
                      <Link
                        href="/login"
                        className="text-sm text-text-secondary transition hover:text-primary"
                      >
                        Masuk
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/register"
                        className="text-sm text-text-secondary transition hover:text-primary"
                      >
                        Daftar
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-border/60">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>© {year} RiFinTrack. Personal finance management.</p>
            <p>Data keuanganmu tetap milikmu.</p>
          </div>
        </div>
      </footer>

      <BackToTop />
    </div>
  );
}
