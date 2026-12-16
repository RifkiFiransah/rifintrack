import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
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
  { href: "#alur", label: "Alur penggunaan" },
  { href: "#data", label: "Data & privasi" },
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
      "Daftarkan bank, e-wallet, atau tunai beserta saldo awalnya agar pencatatan harian dimulai dari kondisi yang benar.",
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
      "Tetapkan batas pengeluaran bulanan per kategori dan target tabungan yang progresnya terlihat otomatis.",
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
      "Susun rencana bulanan, tinjau laporan, lalu unduh ke CSV, Excel, atau PDF bila perlu.",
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
        body: "Daftar lewat halaman Register, lalu masuk memakai email dan password. Setelah masuk, kamu akan tetap login selama 30 hari di perangkat ini.",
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
        body: "Tentukan batas pengeluaran per kategori. Status aman, hampir habis, dan melewati batas dihitung otomatis. Kamu juga bisa menambah kategori pengeluaran baru langsung dari halaman Anggaran, dan menyalin batas dari bulan sebelumnya.",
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
        title: "Susun rencana bulanan",
        body: "Catat pemasukan dan rencana pengeluaran per bagian, misalnya pengelolaan keuangan, personal, atau dompet digital. Total dan sisa uang dihitung otomatis.",
        href: "/plan",
        cta: "Buka rencana",
      },
      {
        title: "Tinjau dan ekspor laporan",
        body: "Pilih periode harian, mingguan, bulanan, atau tahunan. Bandingkan dengan periode sebelumnya, lalu ekspor ke CSV, Excel, atau PDF.",
        href: "/reports",
        cta: "Buka laporan",
      },
      {
        title: "Cadangkan data",
        body: "Unduh salinan seluruh data keuanganmu ke satu file, lalu pulihkan kapan pun saat berpindah perangkat atau ingin mengamankan data.",
        href: "/backup",
        cta: "Buka backup",
      },
    ],
  },
];

const SECURITY_POINTS = [
  {
    icon: ShieldCheck,
    title: "Data terpisah per akun",
    description:
      "Data keuanganmu hanya bisa diakses dari akunmu sendiri, jadi tidak akan tercampur dengan pengguna lain.",
  },
  {
    icon: Wallet,
    title: "Saldo selalu konsisten",
    description:
      "Saldo rekening diperbarui otomatis setiap kali ada transaksi, sehingga angkanya selalu sesuai dengan riwayat pencatatan.",
  },
  {
    icon: WifiOff,
    title: "Tetap bisa dipakai offline",
    description:
      "Saat internet terputus, transaksi disimpan dulu di perangkatmu dan otomatis terkirim begitu koneksi kembali.",
  },
  {
    icon: Download,
    title: "Bisa diunduh dan dicadangkan",
    description:
      "Laporan bisa diunduh sebagai CSV, Excel, atau PDF. Seluruh data juga bisa dicadangkan ke satu file untuk disimpan sendiri.",
  },
];

const FAQ = [
  {
    question: "Apakah data keuangan saya bisa dilihat pengguna lain?",
    answer:
      "Tidak. Semua data keuanganmu tersimpan di akunmu sendiri dan hanya bisa diakses setelah kamu masuk.",
  },
  {
    question: "Kenapa transaksi yang dibatalkan tidak hilang?",
    answer:
      "Agar riwayat tetap tercatat dengan benar. Saat transaksi dibatalkan, transaksi tersebut ditandai Void dan saldo rekening otomatis dikembalikan seperti semula.",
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
    question: "Bagaimana cara memindahkan data ke perangkat lain?",
    answer:
      "Buka halaman Backup, unduh salinan data keuanganmu, lalu gunakan fitur pulihkan di perangkat tujuan. Data yang ada saat ini akan diganti dengan isi cadangan tersebut.",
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
          Panduan singkat penggunaan RiFinTrack, mulai dari menyiapkan rekening
          sampai membaca laporan dan mencadangkan data.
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
            <Badge>Bisa dipakai offline</Badge>
            <Badge>Data privat</Badge>
          </div>
          <h2 className="mt-4 text-xl font-bold leading-snug tracking-tight text-text sm:text-2xl">
            Satu tempat untuk mencatat, menganggarkan, dan memahami uangmu.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            RiFinTrack adalah aplikasi pencatatan keuangan pribadi. Catat setiap
            transaksi, jaga anggaran, kejar target tabungan, lalu lihat ke mana
            uangmu pergi lewat rencana dan laporan.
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
          eyebrow="Alur penggunaan"
          title="Alur mudah memakai RiFinTrack"
          description="Mulai dari menyiapkan rekening, mencatat transaksi, lalu meninjau laporan. Setiap bagian saling terhubung sehingga laporan selalu mengikuti data terbaru."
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
          <p className="text-xs leading-relaxed text-text-secondary">
            Setiap transaksi yang kamu catat langsung memperbarui saldo rekening,
            anggaran, tabungan, notifikasi, hingga laporan. Jadi cukup catat
            sekali, sisanya otomatis mengikuti.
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
            anggaran, rencana, dan laporan jauh lebih akurat.
          </p>
        </div>
      </section>

      <section id="data" className="scroll-mt-24 space-y-4">
        <SectionHeading
          eyebrow="Data & privasi"
          title="Cara RiFinTrack menjaga datamu"
          description="Catatan keuanganmu dibuat tetap rapi, privat, dan mudah dipindahkan kapan pun kamu butuh."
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

      </section>

      <section id="faq" className="scroll-mt-24 space-y-4">
        <SectionHeading
          eyebrow="FAQ"
          title="Pertanyaan yang sering muncul"
          description="Belum menemukan jawaban? Coba ikuti tautan di setiap langkah panduan di atas untuk membuka halaman terkait."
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
