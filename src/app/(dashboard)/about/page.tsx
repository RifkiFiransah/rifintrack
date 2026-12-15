import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Fragment, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Database,
  Download,
  FileText,
  Lightbulb,
  Repeat,
  ShieldCheck,
  Target,
  Wallet,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Tentang & Panduan",
};

const QUICK_LINKS = [
  { href: "#panduan", label: "Panduan penggunaan" },
  { href: "#alur", label: "Alur kerja sistem" },
  { href: "#data", label: "Data & keamanan" },
  { href: "#faq", label: "FAQ" },
];

type FlowStep = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const FLOW_STEPS: FlowStep[] = [
  {
    icon: Wallet,
    title: "Siapkan rekening",
    description:
      "Daftarkan bank, e-wallet, atau tunai. Saldo awal langsung tercatat sebagai entri buku besar.",
  },
  {
    icon: ArrowLeftRight,
    title: "Catat transaksi",
    description:
      "Pemasukan, pengeluaran, dan transfer antar rekening. Tetap bisa dicatat saat offline.",
  },
  {
    icon: Target,
    title: "Atur anggaran & tabungan",
    description:
      "Tetapkan limit bulanan per kategori dan target tabungan dengan progres otomatis.",
  },
  {
    icon: Repeat,
    title: "Otomasi & pengingat",
    description:
      "Jadwalkan transaksi rutin dan terima notifikasi jatuh tempo atau limit yang hampir habis.",
  },
  {
    icon: FileText,
    title: "Evaluasi & laporan",
    description:
      "Baca insight, tinjau laporan, lalu ekspor ke CSV, Excel, atau PDF bila perlu.",
  },
];

type GuideStep = {
  title: string;
  body: string;
  href?: string;
  cta?: string;
};

type GuidePhase = {
  phase: string;
  summary: string;
  steps: GuideStep[];
};

const GUIDE: GuidePhase[] = [
  {
    phase: "Persiapan",
    summary: "Lakukan sekali di awal agar pencatatan harian lancar.",
    steps: [
      {
        title: "Buat akun dan masuk",
        body: "Daftar lewat halaman Register, lalu masuk memakai email dan password. Sesi tersimpan 30 hari di perangkat ini.",
      },
      {
        title: "Daftarkan rekening",
        body: "Tambahkan rekening bank, dompet digital, atau tunai beserta saldo awal sesuai kondisi sebenarnya. Saldo awal tidak bisa diubah atau dibatalkan.",
        href: "/accounts",
        cta: "Kelola rekening",
      },
      {
        title: "Kenali kategori",
        body: "Setiap akun baru otomatis mendapat 16 kategori default: 11 pengeluaran dan 5 pemasukan. Ubah atau tambah kategori bila perlu.",
        href: "/categories",
        cta: "Atur kategori",
      },
    ],
  },
  {
    phase: "Rutinitas harian",
    summary: "Lakukan setiap kali ada uang masuk atau keluar.",
    steps: [
      {
        title: "Catat transaksi",
        body: "Pilih Pemasukan, Pengeluaran, atau Transfer. Isi nominal, tanggal, rekening, dan kategori. Transfer memindahkan saldo antar rekening tanpa mengubah total kekayaan.",
        href: "/transactions",
        cta: "Catat transaksi",
      },
      {
        title: "Susun anggaran bulanan",
        body: "Tentukan limit pengeluaran per kategori. Status aman, hampir habis, dan melewati batas dihitung otomatis. Limit juga bisa disalin dari bulan sebelumnya.",
        href: "/budgets",
        cta: "Buka anggaran",
      },
      {
        title: "Sisihkan tabungan",
        body: "Buat tujuan seperti dana darurat, pembelian, atau perjalanan, lalu catat kontribusi dan penarikan. Progres serta estimasi target dihitung otomatis.",
        href: "/savings",
        cta: "Buka tabungan",
      },
      {
        title: "Jadwalkan transaksi rutin",
        body: "Atur tagihan atau pemasukan berulang harian, mingguan, bulanan, atau tahunan. Saat jatuh tempo, posting transaksinya atau lewati jadwal tersebut.",
        href: "/recurring",
        cta: "Atur transaksi rutin",
      },
    ],
  },
  {
    phase: "Evaluasi berkala",
    summary: "Tinjau kondisi keuangan dan amankan datamu.",
    steps: [
      {
        title: "Cek notifikasi",
        body: "Peringatan anggaran, progres tabungan, pengingat jatuh tempo, dan evaluasi bulanan muncul di halaman Notifikasi.",
        href: "/notifications",
        cta: "Buka notifikasi",
      },
      {
        title: "Baca insight",
        body: "Lihat rasio tabungan, kategori pengeluaran terbesar, status dana darurat, estimasi target, dan rekomendasi bulan ini.",
        href: "/insights",
        cta: "Buka insight",
      },
      {
        title: "Tinjau dan ekspor laporan",
        body: "Pilih periode harian, mingguan, bulanan, atau tahunan. Bandingkan dengan periode sebelumnya, lalu ekspor ke CSV, Excel, atau PDF.",
        href: "/reports",
        cta: "Buka laporan",
      },
      {
        title: "Backup data",
        body: "Unduh seluruh data keuangan dalam satu file JSON, dan pulihkan kapan pun saat berpindah perangkat atau ingin mengamankan data.",
        href: "/backup",
        cta: "Buka backup",
      },
    ],
  },
];

const PIPELINE = [
  {
    title: "Halaman",
    description: "Next.js App Router merender antarmuka dan formulir.",
  },
  {
    title: "API Route",
    description: "Request dikirim ke endpoint /api/* yang sesuai.",
  },
  {
    title: "Validasi",
    description: "Zod memeriksa tipe, nominal, dan relasi antar data.",
  },
  {
    title: "Service",
    description: "Aturan bisnis dijalankan dalam satu transaksi database.",
  },
  {
    title: "Database",
    description: "Prisma menyimpan transaksi dan entri buku besar ke PostgreSQL.",
  },
];

const SECURITY_POINTS = [
  {
    icon: ShieldCheck,
    title: "Data terpisah per akun",
    description:
      "Setiap permintaan difilter berdasarkan pengguna yang sedang login, jadi data keuanganmu tidak tercampur dengan pengguna lain.",
  },
  {
    icon: Database,
    title: "Saldo dihitung dari buku besar",
    description:
      "Saldo rekening adalah hasil penjumlahan entri debit dan kredit, bukan angka yang diedit manual. Ini menjaga riwayat tetap konsisten.",
  },
  {
    icon: WifiOff,
    title: "Tetap bisa dipakai offline",
    description:
      "Saat koneksi terputus, transaksi disimpan di antrean perangkat dan dikirim otomatis ketika online kembali.",
  },
  {
    icon: Download,
    title: "Bisa diekspor dan dicadangkan",
    description:
      "Laporan bisa diunduh sebagai CSV, Excel, atau PDF. Seluruh data juga bisa dibackup dalam format JSON.",
  },
];

const FAQ = [
  {
    question: "Apakah data keuangan saya bisa dilihat pengguna lain?",
    answer:
      "Tidak. Semua data terikat pada akunmu dan setiap query hanya mengambil data milik pengguna yang sedang login.",
  },
  {
    question: "Kenapa transaksi tidak bisa dihapus permanen?",
    answer:
      "Riwayat sengaja dibuat dapat diaudit. Saat transaksi dibatalkan, statusnya menjadi void dan sistem membuat entri balik agar saldo kembali seimbang tanpa menghilangkan jejak.",
  },
  {
    question: "Apa bedanya anggaran dan tabungan?",
    answer:
      "Anggaran membatasi pengeluaran per kategori pada bulan berjalan. Tabungan adalah tujuan jangka panjang dengan target nominal dan progres kontribusi.",
  },
  {
    question: "Apakah saldo awal dihitung sebagai pemasukan?",
    answer:
      "Tidak. Saldo awal dicatat sebagai transaksi khusus yang memengaruhi saldo rekening, tetapi tidak masuk hitungan pemasukan pada laporan.",
  },
  {
    question: "Bagaimana cara memindahkan data ke perangkat lain?",
    answer:
      "Buka halaman Backup, unduh file JSON, lalu gunakan fitur restore di perangkat tujuan. Data yang ada akan digantikan oleh isi backup.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
  icon,
}: {
  eyebrow: string;
  title: string;
  description: string;
  icon?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      {icon ? (
        <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          {icon}
        </span>
      ) : null}
      <div className="max-w-3xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-tight text-text">
          {title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
          {description}
        </p>
      </div>
    </div>
  );
}

export default async function AboutPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="space-y-10">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
          Tentang
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-text sm:text-3xl">
          Tentang &amp; Panduan RiFinTrack
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-text-secondary">
          Panduan singkat untuk memahami cara kerja RiFinTrack, mulai dari
          menyiapkan rekening sampai membaca laporan dan mencadangkan data.
        </p>

        <nav
          aria-label="Navigasi halaman panduan"
          className="mt-4 flex flex-wrap gap-2"
        >
          {QUICK_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary transition hover:border-border-strong hover:bg-surface-muted hover:text-text"
            >
              {link.label}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ))}
        </nav>
      </header>

      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-primary-soft blur-2xl"
          aria-hidden="true"
        />
        <div className="relative max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="success">Panduan</Badge>
            <Badge>PWA</Badge>
            <Badge>Data privat</Badge>
          </div>
          <h2 className="mt-4 text-xl font-bold leading-snug tracking-tight text-text sm:text-2xl">
            Satu tempat untuk mencatat, menganggarkan, dan memahami uangmu.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            RiFinTrack adalah aplikasi manajemen keuangan pribadi berbasis web.
            Catat setiap transaksi, jaga anggaran, kejar target tabungan, lalu
            lihat ke mana uangmu pergi lewat laporan dan insight.
          </p>
          <ul className="mt-5 grid gap-2.5 text-sm text-text-secondary sm:grid-cols-3">
            {[
              "Pencatatan harian yang cepat",
              "Anggaran dan target terukur",
              "Laporan siap diekspor",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-success"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="alur" className="scroll-mt-24 space-y-4">
        <SectionHeading
          eyebrow="Alur kerja"
          title="Bagaimana RiFinTrack bekerja"
          description="Alur utama aplikasi berjalan dari rekening, ke transaksi, lalu ke evaluasi. Setiap tahap saling terhubung sehingga laporan selalu mengikuti data terbaru."
          icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
        />

        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {FLOW_STEPS.map(({ icon: Icon, title, description }, index) => (
            <li key={title} className="relative">
              <div className="card card-hover flex h-full flex-col p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon
                      className="h-5 w-5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-semibold text-text">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                  {description}
                </p>
              </div>
              {index < FLOW_STEPS.length - 1 ? (
                <ArrowRight
                  className="pointer-events-none absolute -right-3.5 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-border-strong lg:block"
                  aria-hidden="true"
                />
              ) : null}
            </li>
          ))}
        </ol>

        <div className="rounded-xl border border-border bg-surface-muted/60 p-4 sm:p-5">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
            {PIPELINE.map((stage, index) => (
              <Fragment key={stage.title}>
                <div className="flex-1 rounded-xl border border-border bg-surface p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-text-muted">
                    Tahap {index + 1}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-text">
                    {stage.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                    {stage.description}
                  </p>
                </div>
                {index < PIPELINE.length - 1 ? (
                  <>
                    <ArrowDown
                      className="mx-auto h-4 w-4 shrink-0 self-center text-border-strong lg:hidden"
                      aria-hidden="true"
                    />
                    <ArrowRight
                      className="hidden h-4 w-4 shrink-0 self-center text-border-strong lg:block"
                      aria-hidden="true"
                    />
                  </>
                ) : null}
              </Fragment>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-text-secondary">
            Setelah data tersimpan, notifikasi, insight, dan laporan dihitung
            dari sumber yang sama. Karena itu, satu transaksi yang dicatat akan
            langsung terlihat di saldo, anggaran, dan laporan terkait.
          </p>
        </div>
      </section>

      <section id="panduan" className="scroll-mt-24 space-y-4">
        <SectionHeading
          eyebrow="Langkah demi langkah"
          title="Panduan penggunaan"
          description="Ikuti urutan berikut. Kamu tidak harus menyelesaikan semuanya sekaligus; mulai dari kebutuhan yang paling mendesak."
          icon={<Target className="h-5 w-5" aria-hidden="true" />}
        />

        <div className="space-y-4">
          {GUIDE.map((phase, phaseIndex) => (
            <section key={phase.phase} className="card p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="bg-brand inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white shadow-brand">
                  {phaseIndex + 1}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-text">
                    {phase.phase}
                  </h3>
                  <p className="mt-0.5 text-sm text-text-secondary">
                    {phase.summary}
                  </p>
                </div>
              </div>

              <ol className="mt-4 space-y-3">
                {phase.steps.map((step, stepIndex) => (
                  <li
                    key={step.title}
                    className="rounded-xl border border-border bg-surface-muted/40 p-4"
                  >
                    <div className="flex gap-3">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface text-[11px] font-semibold text-text-secondary">
                        {stepIndex + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-semibold text-text">
                          {step.title}
                        </h4>
                        <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                          {step.body}
                        </p>
                        {step.href ? (
                          <Link
                            href={step.href}
                            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition hover:text-primary-hover"
                          >
                            {step.cta ?? "Buka halaman"}
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-accent/30 bg-accent-soft/60 p-4 text-sm text-text-secondary">
          <Lightbulb
            className="mt-0.5 h-5 w-5 shrink-0 text-accent"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <p>
            <span className="font-semibold text-text">Tips:</span> biasakan
            mencatat transaksi di hari yang sama. Data yang konsisten membuat
            anggaran, insight, dan laporan jauh lebih akurat.
          </p>
        </div>
      </section>

      <section id="data" className="scroll-mt-24 space-y-4">
        <SectionHeading
          eyebrow="Data & keamanan"
          title="Cara RiFinTrack menjaga datamu"
          description="Beberapa keputusan desain dibuat agar catatan keuangan tetap rapi, dapat dipercaya, dan mudah dipindahkan."
          icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          {SECURITY_POINTS.map(
            ({ icon: Icon, title, description }) => (
              <section key={title} className="card p-5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon
                      className="h-5 w-5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>
                  <h3 className="text-sm font-semibold text-text">{title}</h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
                  {description}
                </p>
              </section>
            ),
          )}
        </div>

        <div className="card p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-text">
            Yang terjadi saat transaksi disimpan
          </h3>
          <ol className="mt-3 space-y-3 text-sm text-text-secondary">
            <li className="flex gap-3">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-[11px] font-semibold text-text-secondary">
                1
              </span>
              Nominal disimpan sebagai bilangan bulat rupiah tanpa pembulatan
              desimal, lalu divalidasi sebelum masuk ke database.
            </li>
            <li className="flex gap-3">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-[11px] font-semibold text-text-secondary">
                2
              </span>
              Service membuat entri buku besar debit atau kredit pada rekening
              yang terlibat, termasuk dua sisi untuk transaksi transfer.
            </li>
            <li className="flex gap-3">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-[11px] font-semibold text-text-secondary">
                3
              </span>
              Saldo rekening, realisasi anggaran, progres tabungan, dan laporan
              dihitung dari entri yang sama sehingga selalu sinkron.
            </li>
          </ol>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 space-y-4">
        <SectionHeading
          eyebrow="FAQ"
          title="Pertanyaan yang sering muncul"
          description="Belum menemukan jawaban? Coba jelajahi halaman terkait lewat tautan di setiap langkah panduan di atas."
        />

        <div className="space-y-2.5">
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
      </section>

      <section className="card p-6 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-base font-semibold text-text">
              Siap mulai mencatat?
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              Mulai dari satu transaksi hari ini, lalu tinjau perkembanganmu
              setiap minggu.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/transactions"
              className="bg-brand inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold text-white shadow-brand transition hover:-translate-y-0.5 hover:bg-brand-hover active:translate-y-0"
            >
              Catat transaksi
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-text shadow-sm transition hover:-translate-y-0.5 hover:border-border-strong hover:bg-surface-muted"
            >
              Kembali ke dashboard
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
