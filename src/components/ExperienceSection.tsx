import { useEffect, useState } from 'react';
import { ArrowUpRight, Maximize2, X } from 'lucide-react';
import { Reveal } from './Reveal';
import type { ExperienceItem, VentureItem } from '../types/portfolio';

function isSafeExternalUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

interface ExperienceSectionProps {
  ventures: VentureItem[];
  experiences: ExperienceItem[];
}

type ViewMode = 'semua' | 'usaha' | 'kerja';

const MIMI_JOKI_SERVICES = [
  { name: 'Skripsi & Tugas Akhir (BAB 1–6)', price: 'Mulai Rp 350K' },
  { name: 'Olah Data Statistik (SPSS)', price: 'Rp 120K – 250K' },
  { name: 'Pembuatan Slide PPT Presentasi', price: 'Rp 50K – 90K' },
  { name: 'Layouting & Sitasi Mendeley/Zotero', price: 'Rp 25K – 60K' },
  { name: 'Tugas Kuliah, Makalah & Laporan', price: 'Rp 20K – 85K' },
];

const KSP_PROGRAMS = [
  { name: 'Pinjaman Dana Mahasiswa', detail: 'Rp 100 Rb – 10 Juta · Tenor 1–12 Bln · 10%/bln flat' },
  { name: 'TAMA (Tabungan Fleksibel)', detail: 'Bunga 4%/thn · Bebas setor tarik & admin' },
  { name: 'DEKA (Deposito Kelas)', detail: '3 Bln 7% · 6 Bln 9% · 12 Bln 12%/thn' },
  { name: 'TARA (Tabungan Target)', detail: 'Min. Rp 50 Rb/bln · 10%/thn + cash reward' },
];

interface PosterAsset {
  src: string;
  alt: string;
}

export function ExperienceSection({ ventures, experiences }: ExperienceSectionProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('semua');
  const [activePoster, setActivePoster] = useState<PosterAsset | null>(null);

  useEffect(() => {
    if (!activePoster) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActivePoster(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePoster]);

  const showVentures = viewMode === 'semua' || viewMode === 'usaha';
  const showWork = viewMode === 'semua' || viewMode === 'kerja';

  return (
    <section id="karier-usaha" className="scroll-mt-20 border-t border-white/[0.08] py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal variant="up">
            <div>
              <p className="text-xs font-medium text-[#d4af37]">Rekam Jejak &amp; Bisnis</p>
              <h2 className="mt-2 font-display-serif text-3xl font-semibold tracking-tight text-[#eef4f0] sm:text-4xl">
                Ekosistem Usaha &amp; Pengalaman Kerja
              </h2>
              <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-[#a6b7ac]">
                Perjalanan membangun unit usaha lintas sektor sekaligus pengalaman operasional di bidang perkebunan kelapa sawit, farmasi, pengawasan, penjualan, keamanan, dan transportasi.
              </p>
            </div>
          </Reveal>

          <div
            className="inline-flex self-start rounded-lg bg-[#121c17] p-1 md:self-auto"
            role="tablist"
            aria-label="Filter karier dan usaha"
          >
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'usaha', label: `Usaha (${ventures.length})` },
                { id: 'kerja', label: `Pengalaman (${experiences.length})` },
              ] as const
            ).map((tab) => {
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setViewMode(tab.id)}
                  className={`h-9 rounded-md px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#1f3127] text-[#d4af37]'
                      : 'text-[#a6b7ac] hover:text-[#eef4f0]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 space-y-12">
          {/* Ekosistem Usaha */}
          {showVentures && (
            <div>
              <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.08] pb-3">
                <h3 className="font-display-serif text-xl font-semibold text-[#eef4f0]">
                  Inisiatif &amp; Ekosistem Usaha
                </h3>
                <span className="text-xs text-[#a6b7ac] tabular-nums">
                  {ventures.length} unit usaha
                </span>
              </div>

              {/* Sorotan Resmi Mimi Joki (Logo & Poster Asli) */}
              <Reveal variant="up" delay={40}>
              <div className="card-lift mt-5 grid grid-cols-1 gap-6 overflow-hidden rounded-xl border border-[#d4af37]/30 bg-[#121c17] p-5 sm:p-6 lg:grid-cols-12 lg:items-center">
                <div className="flex flex-col gap-5 lg:col-span-7">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#d4af37]/40 bg-[#f2f3f0] p-1">
                      <img
                        src="/assets/aistudio/image_157e20e4.png"
                        alt="Logo resmi Mimi Joki"
                        referrerPolicy="no-referrer"
                        className="h-full w-full rounded-full object-contain"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#d4af37]">
                        Usaha Aktif · Jasa Akademik &amp; Skripsi
                      </p>
                      <h4 className="font-display-serif text-2xl font-semibold text-[#eef4f0]">
                        Mimi Joki
                      </h4>
                    </div>
                  </div>

                  <p className="max-w-[58ch] text-sm leading-relaxed text-[#a6b7ac]">
                    Bantuan tugas kuliah dan skripsi dari A–Z dengan pengerjaan cepat, rapi, garansi revisi, serta menjaga privasi.
                  </p>

                  <dl className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
                    {MIMI_JOKI_SERVICES.map((svc) => (
                      <div
                        key={svc.name}
                        className="flex flex-wrap items-baseline justify-between gap-2 py-2.5"
                      >
                        <dt className="text-[#dce8e0]">{svc.name}</dt>
                        <dd className="font-code text-xs font-medium text-[#d4af37] tabular-nums">
                          {svc.price}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 pt-1 text-xs">
                    <a
                      href="https://mimijoki-2zzapeyz.manus.space/"
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#d4af37] px-4 font-semibold text-[#0b110e] hover:bg-[#e5c455]"
                    >
                      Kunjungi Website
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href="https://wa.me/6282211697190"
                      target="_blank"
                      rel="noreferrer noopener"
                      className="font-medium text-[#8ce99a] tabular-nums hover:underline"
                    >
                      WA 0822-1169-7190
                    </a>
                    <span className="text-white/20" aria-hidden="true">·</span>
                    <a
                      href="https://www.instagram.com/jasajokimu2026"
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-[#dce8e0] hover:text-[#d4af37]"
                    >
                      IG @jasajokimu2026
                    </a>
                    <span className="text-white/20" aria-hidden="true">·</span>
                    <a
                      href="https://www.tiktok.com/@jasajokimu2026"
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-[#dce8e0] hover:text-[#d4af37]"
                    >
                      TikTok @jasajokimu2026
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePoster({
                        src: '/assets/aistudio/image_d2730f41.png',
                        alt: 'Poster lengkap daftar layanan dan harga Mimi Joki',
                      })
                    }
                    className="group relative block w-full overflow-hidden rounded-lg border border-white/[0.12] bg-[#0b110e] text-left focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                    aria-label="Perbesar poster layanan Mimi Joki"
                  >
                    <img
                      src="/assets/aistudio/image_d2730f41.png"
                      alt="Poster daftar layanan dan harga Mimi Joki"
                      referrerPolicy="no-referrer"
                      className="mx-auto max-h-[380px] w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-md bg-[#0b110e]/85 px-3 py-1.5 text-xs font-medium text-[#eef4f0] border border-white/15">
                      <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                      Perbesar Poster
                    </span>
                  </button>
                </div>
              </div>
              </Reveal>

              {/* Sorotan Resmi KSP Raden Mas (Skema Pinjaman & Tabungan Mahasiswa) */}
              <Reveal variant="up" delay={60}>
              <div className="card-lift mt-5 grid grid-cols-1 gap-6 overflow-hidden rounded-xl border border-white/[0.1] bg-[#121c17] p-5 sm:p-6 lg:grid-cols-12 lg:items-center">
                <div className="flex flex-col gap-5 lg:col-span-6">
                  <div>
                    <p className="text-xs font-medium text-[#d4af37]">
                      Koperasi Simpan Pinjam · Pekanbaru &amp; Kota Bekasi
                    </p>
                    <h4 className="mt-1 font-display-serif text-2xl font-semibold text-[#eef4f0]">
                      KSP Raden Mas
                    </h4>
                  </div>

                  <p className="max-w-[56ch] text-sm leading-relaxed text-[#a6b7ac]">
                    Program pinjaman dana mahasiswa dan simpanan <strong className="font-medium text-[#dce8e0]">Tabungan Raden Mas</strong> dengan proses pencairan maksimal 1×24 jam, bebas biaya admin bulanan, serta promo cashback dan voucher Mie Petir.
                  </p>

                  <dl className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
                    {KSP_PROGRAMS.map((item) => (
                      <div key={item.name} className="py-2.5">
                        <dt className="font-medium text-[#dce8e0]">{item.name}</dt>
                        <dd className="mt-0.5 text-xs text-[#d4af37] tabular-nums">
                          {item.detail}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <p className="text-xs text-[#a6b7ac]">
                    Klik salah satu poster di samping untuk memperbesar tabel angsuran, syarat pengajuan, dan simulasi bunga simpanan.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePoster({
                        src: '/assets/aistudio/image_e6865ff4.png',
                        alt: 'Daftar angsuran pinjaman dan syarat pengajuan KSP Raden Mas',
                      })
                    }
                    className="group relative flex flex-col overflow-hidden rounded-lg border border-white/[0.12] bg-[#0b110e] text-left focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                    aria-label="Perbesar tabel angsuran pinjaman KSP Raden Mas"
                  >
                    <img
                      src="/assets/aistudio/image_e6865ff4.png"
                      alt="Daftar angsuran pinjaman KSP Raden Mas"
                      referrerPolicy="no-referrer"
                      className="h-64 w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    <span className="flex items-center justify-between gap-2 border-t border-white/[0.08] px-3 py-2 text-xs text-[#dce8e0]">
                      <span>Skema Pinjaman</span>
                      <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActivePoster({
                        src: '/assets/aistudio/image_48918f14.png',
                        alt: 'Program simpanan mahasiswa Tabungan Raden Mas KSP Raden Mas',
                      })
                    }
                    className="group relative flex flex-col overflow-hidden rounded-lg border border-white/[0.12] bg-[#0b110e] text-left focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                    aria-label="Perbesar brosur Tabungan Raden Mas"
                  >
                    <img
                      src="/assets/aistudio/image_48918f14.png"
                      alt="Program simpanan mahasiswa Tabungan Raden Mas"
                      referrerPolicy="no-referrer"
                      className="h-64 w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    <span className="flex items-center justify-between gap-2 border-t border-white/[0.08] px-3 py-2 text-xs text-[#dce8e0]">
                      <span>Tabungan Mahasiswa</span>
                      <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              </div>
              </Reveal>

              {/* Sorotan Resmi Mie Petir (Logo, Foto Produk & Poster Promo) */}
              <Reveal variant="up" delay={60}>
              <div className="card-lift mt-5 grid grid-cols-1 gap-6 overflow-hidden rounded-xl border border-white/[0.1] bg-[#121c17] p-5 sm:p-6 lg:grid-cols-12 lg:items-center">
                <div className="flex flex-col gap-5 lg:col-span-5">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setActivePoster({
                          src: '/assets/aistudio/image_83560975.png',
                          alt: 'Logo resmi Mie Petir — Pedasnya Meledak!',
                        })
                      }
                      className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#d4af37]/40 bg-[#f4f4f4] p-0.5 focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                      aria-label="Perbesar logo Mie Petir"
                    >
                      <img
                        src="/assets/aistudio/image_83560975.png"
                        alt="Logo resmi Mie Petir"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </button>
                    <div>
                      <p className="text-xs font-medium text-[#d4af37]">
                        Usaha Aktif · Kuliner · Bekasi
                      </p>
                      <h4 className="font-display-serif text-2xl font-semibold text-[#eef4f0]">
                        Mie Petir
                      </h4>
                    </div>
                  </div>

                  <p className="max-w-[50ch] text-sm leading-relaxed text-[#a6b7ac]">
                    Sajian mie pedas dengan ciri khas <strong className="font-medium text-[#dce8e0]">Pedasnya Meledak!</strong> yang disajikan lengkap bersama telur ceplok, sawi, irisan timun, dan tomat segar. Salah satu fokus penjualan aktif di Bekasi serta terintegrasi dengan program voucher anggota KSP Raden Mas.
                  </p>

                  <p className="text-xs text-[#a6b7ac]">
                    Klik logo, foto produk, atau poster promo untuk melihat ukuran penuh.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePoster({
                        src: '/assets/aistudio/image_09f6f080.png',
                        alt: 'Foto produk asli Mie Petir dengan telur ceplok dan sayuran',
                      })
                    }
                    className="group relative flex flex-col overflow-hidden rounded-lg border border-white/[0.12] bg-[#0b110e] text-left focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                    aria-label="Perbesar foto produk Mie Petir"
                  >
                    <img
                      src="/assets/aistudio/image_09f6f080.png"
                      alt="Foto produk asli Mie Petir"
                      referrerPolicy="no-referrer"
                      className="h-64 w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    <span className="flex items-center justify-between gap-2 border-t border-white/[0.08] px-3 py-2 text-xs text-[#dce8e0]">
                      <span>Foto Produk</span>
                      <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActivePoster({
                        src: '/assets/aistudio/image_29a18baf.png',
                        alt: 'Poster promosi Mie Petir X 50',
                      })
                    }
                    className="group relative flex flex-col overflow-hidden rounded-lg border border-white/[0.12] bg-[#0b110e] text-left focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                    aria-label="Perbesar poster promo Mie Petir X 50"
                  >
                    <img
                      src="/assets/aistudio/image_29a18baf.png"
                      alt="Poster promosi Mie Petir X 50"
                      referrerPolicy="no-referrer"
                      className="h-64 w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    <span className="flex items-center justify-between gap-2 border-t border-white/[0.08] px-3 py-2 text-xs text-[#dce8e0]">
                      <span>Poster Promo X 50</span>
                      <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              </div>
              </Reveal>

              {/* Sorotan Resmi Produk Digital & Petir Store */}
              <Reveal variant="up" delay={60}>
              <div className="card-lift mt-5 grid grid-cols-1 gap-6 overflow-hidden rounded-xl border border-white/[0.1] bg-[#121c17] p-5 sm:p-6 lg:grid-cols-12 lg:items-center">
                <div className="flex flex-col gap-5 lg:col-span-5">
                  <div>
                    <p className="text-xs font-medium text-[#d4af37]">
                      Usaha Aktif · Layanan &amp; Produk Digital
                    </p>
                    <h4 className="mt-1 font-display-serif text-2xl font-semibold text-[#eef4f0]">
                      Petir Store &amp; Produk Digital
                    </h4>
                  </div>

                  <p className="max-w-[50ch] text-sm leading-relaxed text-[#a6b7ac]">
                    Menyediakan paket langganan produktivitas AI untuk kebutuhan akademik dan kerja, serta layanan kebutuhan media sosial dengan dukungan pembayaran QRIS All Payment.
                  </p>

                  <dl className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
                    <div className="py-2.5">
                      <dt className="font-medium text-[#dce8e0]">Paket Google AI Pro (18 Bulan · 5 TB)</dt>
                      <dd className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                        <span className="text-[#d4af37] tabular-nums">30 ribuan · Aktivasi link</span>
                        <span className="text-white/20" aria-hidden="true">·</span>
                        <a
                          href="https://wa.me/628114919900"
                          target="_blank"
                          rel="noreferrer noopener"
                          className="font-medium text-[#8ce99a] tabular-nums hover:underline"
                        >
                          WA 08114919900
                        </a>
                      </dd>
                    </div>
                    <div className="py-2.5">
                      <dt className="font-medium text-[#dce8e0]">Petir Store — Kebutuhan Sosmed</dt>
                      <dd className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                        <span className="text-[#d4af37]">TikTok, Instagram &amp; Facebook · QRIS</span>
                        <span className="text-white/20" aria-hidden="true">·</span>
                        <a
                          href="https://wa.me/6281258450064"
                          target="_blank"
                          rel="noreferrer noopener"
                          className="font-medium text-[#8ce99a] tabular-nums hover:underline"
                        >
                          WA 0812-5845-0064
                        </a>
                      </dd>
                    </div>
                  </dl>

                  <p className="text-xs text-[#a6b7ac]">
                    Klik salah satu poster di samping untuk memperbesar rincian paket dan harga.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePoster({
                        src: '/assets/aistudio/image_bfb05616.png',
                        alt: 'Poster penawaran Google AI Pro 18 Bulan penyimpanan 5 TB',
                      })
                    }
                    className="group relative flex flex-col overflow-hidden rounded-lg border border-white/[0.12] bg-[#0b110e] text-left focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                    aria-label="Perbesar poster Google AI Pro 18 Bulan"
                  >
                    <img
                      src="/assets/aistudio/image_bfb05616.png"
                      alt="Poster Google AI Pro 18 Bulan 5 TB"
                      referrerPolicy="no-referrer"
                      className="h-72 w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    <span className="flex items-center justify-between gap-2 border-t border-white/[0.08] px-3 py-2 text-xs text-[#dce8e0]">
                      <span>Google AI Pro · 5 TB</span>
                      <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActivePoster({
                        src: '/assets/aistudio/image_3779fa95.png',
                        alt: 'Poster layanan kebutuhan sosial media Petir Store',
                      })
                    }
                    className="group relative flex flex-col overflow-hidden rounded-lg border border-white/[0.12] bg-[#0b110e] text-left focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                    aria-label="Perbesar poster Petir Store Jasa Kebutuhan Sosmed"
                  >
                    <img
                      src="/assets/aistudio/image_3779fa95.png"
                      alt="Poster Petir Store Jasa Kebutuhan Sosmed"
                      referrerPolicy="no-referrer"
                      className="h-72 w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    <span className="flex items-center justify-between gap-2 border-t border-white/[0.08] px-3 py-2 text-xs text-[#dce8e0]">
                      <span>Petir Store · Sosmed</span>
                      <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              </div>
              </Reveal>

              {/* Sorotan Resmi UMKM Mas Bay / Kios Mas Bay */}
              <Reveal variant="up" delay={60}>
              <div className="card-lift mt-5 grid grid-cols-1 gap-6 overflow-hidden rounded-xl border border-white/[0.1] bg-[#121c17] p-5 sm:p-6 lg:grid-cols-12 lg:items-center">
                <div className="flex flex-col gap-4 lg:col-span-5">
                  <div>
                    <p className="text-xs font-medium text-[#d4af37]">
                      Usaha Aktif · Retail, Kuliner &amp; Jasa Keuangan
                    </p>
                    <h4 className="mt-1 font-display-serif text-2xl font-semibold text-[#eef4f0]">
                      UMKM Mas Bay (Kios Mas Bay)
                    </h4>
                  </div>

                  <p className="max-w-[50ch] text-sm leading-relaxed text-[#a6b7ac]">
                    Kios kebutuhan harian dan layanan transaksi masyarakat, sekaligus penjualan produk makanan kemasan dan rice bowl siap santap.
                  </p>

                  <dl className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
                    <div className="py-2.5">
                      <dt className="font-medium text-[#dce8e0]">Kebutuhan &amp; Kuliner</dt>
                      <dd className="mt-0.5 text-xs text-[#a6b7ac]">
                        Kopi cup panas/dingin · Pop Mie · Surya batangan · Obat umum · Kurma kemasan · Rice bowl
                      </dd>
                    </div>
                    <div className="py-2.5">
                      <dt className="font-medium text-[#dce8e0]">Layanan Transaksi</dt>
                      <dd className="mt-0.5 text-xs text-[#a6b7ac]">
                        Agen BRILink (tarik &amp; transfer) · Top up DANA, GoPay, OVO, ShopeePay · E-Money / Flazz
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                    <a
                      href="https://wa.me/6282260067190"
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#d4af37] px-4 font-semibold text-[#0b110e] tabular-nums hover:bg-[#e5c455]"
                    >
                      WA 0822-6006-7190
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <span className="text-[#a6b7ac]">Klik gambar untuk memperbesar.</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePoster({
                        src: '/assets/aistudio/image_6ccb7abc.png',
                        alt: 'Poster layanan Kios Mas Bay — produk, BRILink, top up e-wallet dan e-money',
                      })
                    }
                    className="group relative flex flex-col overflow-hidden rounded-lg border border-white/[0.12] bg-[#0b110e] text-left focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                    aria-label="Perbesar poster Kios Mas Bay"
                  >
                    <img
                      src="/assets/aistudio/image_6ccb7abc.png"
                      alt="Poster layanan Kios Mas Bay"
                      referrerPolicy="no-referrer"
                      className="h-56 w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    <span className="flex items-center justify-between gap-2 border-t border-white/[0.08] px-3 py-2 text-xs text-[#dce8e0]">
                      <span>Kios Mas Bay</span>
                      <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActivePoster({
                        src: '/assets/aistudio/image_67ec407b.png',
                        alt: 'Foto produk kurma kemasan UMKM Mas Bay',
                      })
                    }
                    className="group relative flex flex-col overflow-hidden rounded-lg border border-white/[0.12] bg-[#0b110e] text-left focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                    aria-label="Perbesar foto kurma kemasan UMKM Mas Bay"
                  >
                    <img
                      src="/assets/aistudio/image_67ec407b.png"
                      alt="Kurma kemasan UMKM Mas Bay"
                      referrerPolicy="no-referrer"
                      className="h-56 w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    <span className="flex items-center justify-between gap-2 border-t border-white/[0.08] px-3 py-2 text-xs text-[#dce8e0]">
                      <span>Kurma Kemasan</span>
                      <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActivePoster({
                        src: '/assets/aistudio/image_ec7537cd.png',
                        alt: 'Foto menu rice bowl nugget telur sambal UMKM Mas Bay',
                      })
                    }
                    className="group relative flex flex-col overflow-hidden rounded-lg border border-white/[0.12] bg-[#0b110e] text-left focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                    aria-label="Perbesar foto rice bowl UMKM Mas Bay"
                  >
                    <img
                      src="/assets/aistudio/image_ec7537cd.png"
                      alt="Menu rice bowl UMKM Mas Bay"
                      referrerPolicy="no-referrer"
                      className="h-56 w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    <span className="flex items-center justify-between gap-2 border-t border-white/[0.08] px-3 py-2 text-xs text-[#dce8e0]">
                      <span>Rice Bowl</span>
                      <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              </div>
              </Reveal>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {ventures.map((venture, idx) => (
                  <Reveal key={venture.id} variant="up" delay={(idx % 3) * 70}>
                  <article
                    className="card-lift flex h-full flex-col justify-between rounded-xl border border-white/[0.08] bg-[#121c17] p-5 hover:border-[#d4af37]/35"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-3 text-xs text-[#a6b7ac]">
                        <span>{venture.bidang}</span>
                        <span className="font-display-serif text-sm text-[#d4af37] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h4 className="mt-2 font-display-serif text-lg font-semibold text-[#eef4f0]">
                        {venture.nama}
                      </h4>
                      <p className="mt-1 text-xs font-medium text-[#8ce99a]">
                        {venture.peran}
                        <span className="mx-2 text-white/20" aria-hidden="true">·</span>
                        {venture.lokasi}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#a6b7ac]">
                        {venture.deskripsi}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3 text-xs">
                      <span className="text-[#dce8e0]/80">
                        Status: <span className="text-[#d4af37]">{venture.status}</span>
                      </span>
                      {isSafeExternalUrl(venture.tautan) && (
                        <a
                          href={venture.tautan}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 font-semibold text-[#8ce99a] whitespace-nowrap hover:underline"
                        >
                          Kunjungi
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </article>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {/* Pengalaman Kerja */}
          {showWork && (
            <div>
              <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.08] pb-3">
                <h3 className="font-display-serif text-xl font-semibold text-[#eef4f0]">
                  Pengalaman Kerja
                </h3>
                <span className="text-xs text-[#a6b7ac] tabular-nums">
                  {experiences.length} posisi
                </span>
              </div>

              <ol className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
                {experiences.map((exp, idx) => (
                  <li key={exp.id}>
                    <Reveal
                      variant="up"
                      delay={Math.min(idx * 55, 280)}
                      className="grid grid-cols-1 gap-2 py-5 md:grid-cols-12 md:items-baseline md:gap-6"
                    >
                    <div className="flex items-baseline gap-3 md:col-span-4">
                      <span className="font-display-serif text-sm font-medium text-[#d4af37] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <div>
                        <h4 className="text-[15px] font-semibold text-[#eef4f0]">{exp.posisi}</h4>
                        <p className="mt-0.5 text-xs text-[#a6b7ac]">{exp.bidang}</p>
                      </div>
                    </div>

                    <div className="pl-7 md:col-span-4 md:pl-0">
                      <p className="text-sm font-medium text-[#8ce99a]">{exp.instansi}</p>
                      <p className="mt-0.5 text-xs text-[#a6b7ac]">{exp.lokasi}</p>
                    </div>

                    <div className="pl-7 md:col-span-4 md:pl-0">
                      <p className="text-sm leading-relaxed text-[#a6b7ac]">
                        {exp.deskripsi}
                      </p>
                      {exp.gambarList && exp.gambarList.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2.5">
                          {exp.gambarList.map((photo) => (
                            <button
                              key={photo.src}
                              type="button"
                              onClick={() =>
                                setActivePoster({
                                  src: photo.src,
                                  alt: photo.alt,
                                })
                              }
                              className="group relative h-20 w-28 overflow-hidden rounded-md border border-white/[0.12] bg-[#0b110e] focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                              aria-label={`Perbesar ${photo.alt}`}
                            >
                              <img
                                src={photo.src}
                                alt={photo.alt}
                                referrerPolicy="no-referrer"
                                className={`h-full w-full object-cover transition-transform duration-200 ${
                                  photo.cropCenter
                                    ? 'object-center scale-[1.55] group-hover:scale-[1.62]'
                                    : 'object-top group-hover:scale-[1.06]'
                                }`}
                              />
                              <span
                                className="absolute right-1.5 bottom-1.5 inline-flex h-5 w-5 items-center justify-center rounded bg-[#0b110e]/80 text-[#d4af37]"
                                aria-hidden="true"
                              >
                                <Maximize2 className="h-3 w-3" />
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Poster Usaha */}
      {activePoster && (
        <div
          className="backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activePoster.alt}
          onClick={() => setActivePoster(null)}
        >
          <div
            className="panel-enter relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#d4af37]/30 bg-[#0b110e] p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Tutup pratinjau poster"
              onClick={() => setActivePoster(null)}
              className="fixed top-5 right-5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 bg-[#0b110e]/90 text-[#eef4f0] hover:border-[#d4af37]"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={activePoster.src}
              alt={activePoster.alt}
              referrerPolicy="no-referrer"
              className="h-auto w-full rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
