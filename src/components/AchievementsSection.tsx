import { useEffect, useState } from 'react';
import { BookOpen, Maximize2, X } from 'lucide-react';
import { Reveal } from './Reveal';
import type { AchievementItem, LeadershipItem } from '../types/portfolio';

interface AchievementsSectionProps {
  prestasi: AchievementItem[];
  organisasi: LeadershipItem[];
  fokusSaatIni: string[];
  catatanPribadi: string;
}

interface PhotoAsset {
  src: string;
  alt: string;
}

export function AchievementsSection({
  prestasi,
  organisasi,
  fokusSaatIni,
  catatanPribadi,
}: AchievementsSectionProps) {
  const [activePhoto, setActivePhoto] = useState<PhotoAsset | null>(null);

  useEffect(() => {
    if (!activePhoto) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActivePhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePhoto]);

  return (
    <section id="prestasi" className="scroll-mt-20 border-t border-white/[0.08] py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        {/* Top Row: Fokus Saat Ini + Catatan Pribadi & Karya Tulis */}
        <Reveal variant="scale">
        <div className="grid grid-cols-1 gap-8 rounded-xl border border-[#d4af37]/25 bg-[#121c17] p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#d4af37]">Prioritas Berjalan</p>
            <h2 className="mt-2 font-display-serif text-2xl font-semibold tracking-tight text-[#eef4f0] sm:text-3xl">
              Fokus Saat Ini
            </h2>
            <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {fokusSaatIni.map((fokus, idx) => (
                <li
                  key={fokus}
                  className="flex items-start gap-3 border-t border-white/[0.08] pt-3 text-sm text-[#dce8e0]"
                >
                  <span className="font-display-serif text-sm font-medium text-[#d4af37] tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span className="leading-relaxed">{fokus}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between border-t border-white/[0.08] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#8ce99a]">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Karya Tulis &amp; Cerita Diri</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#a6b7ac]">
                {catatanPribadi}
              </p>
            </div>
            <p className="mt-5 text-xs text-[#dce8e0]/80">
              Anak ke-2 di keluarga
              <span className="mx-2 text-white/20" aria-hidden="true">·</span>
              Buku Dokumenter Perjalanan Hidup &amp; Novel
            </p>
          </div>
        </div>
        </Reveal>

        {/* Bottom Split: Prestasi & Organisasi */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Prestasi */}
          <div className="lg:col-span-6">
            <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.08] pb-3">
              <div>
                <p className="text-xs font-medium text-[#d4af37]">Penghargaan</p>
                <h3 className="mt-1 font-display-serif text-2xl font-semibold text-[#eef4f0]">
                  Prestasi &amp; Kompetisi
                </h3>
              </div>
              <span className="text-xs text-[#a6b7ac] tabular-nums">{prestasi.length} capaian</span>
            </div>

            <ol className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
              {prestasi.map((item, idx) => (
                <li key={item.id} className="py-5">
                  <Reveal variant="left" delay={idx * 70}>
                  <div className="flex items-baseline justify-between gap-4 text-xs">
                    <span className="font-display-serif text-base font-medium text-[#d4af37] tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="text-[#8ce99a]">
                      {item.tingkat}
                      <span className="mx-2 text-white/20" aria-hidden="true">·</span>
                      <span className="text-[#a6b7ac]">{item.bidang}</span>
                    </span>
                  </div>
                  <h4 className="mt-1.5 text-[15px] font-semibold text-[#eef4f0]">{item.judul}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#a6b7ac]">{item.deskripsi}</p>
                  {item.gambarList && item.gambarList.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {item.gambarList.map((photo) => (
                        <button
                          key={photo.src}
                          type="button"
                          onClick={() => setActivePhoto(photo)}
                          className="group relative h-24 w-36 overflow-hidden rounded-md border border-white/[0.12] bg-[#0b110e] focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                          aria-label={`Perbesar ${photo.alt}`}
                        >
                          <img
                            src={photo.src}
                            alt={photo.alt}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.05]"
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
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>

          {/* Kepemimpinan & Organisasi */}
          <div className="lg:col-span-6">
            <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.08] pb-3">
              <div>
                <p className="text-xs font-medium text-[#d4af37]">Amanah &amp; Kontribusi</p>
                <h3 className="mt-1 font-display-serif text-2xl font-semibold text-[#eef4f0]">
                  Kepemimpinan &amp; Organisasi
                </h3>
              </div>
              <span className="text-xs text-[#a6b7ac] tabular-nums">{organisasi.length} amanah</span>
            </div>

            <ol className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
              {organisasi.map((item, idx) => (
                <li key={item.id} className="py-5">
                  <Reveal variant="right" delay={idx * 70}>
                  <div className="flex items-baseline justify-between gap-4 text-xs">
                    <span className="font-display-serif text-base font-medium text-[#d4af37] tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="text-[#a6b7ac]">{item.periode}</span>
                  </div>
                  <h4 className="mt-1.5 text-[15px] font-semibold text-[#eef4f0]">
                    {item.peran} — {item.organisasi}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#a6b7ac]">{item.deskripsi}</p>
                  {item.gambarList && item.gambarList.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {item.gambarList.map((photo) => (
                        <button
                          key={photo.src}
                          type="button"
                          onClick={() => setActivePhoto(photo)}
                          className="group relative h-28 w-48 overflow-hidden rounded-md border border-white/[0.12] bg-[#0b110e] focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                          aria-label={`Perbesar ${photo.alt}`}
                        >
                          <img
                            src={photo.src}
                            alt={photo.alt}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.05]"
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
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Lightbox Foto Dokumentasi */}
      {activePhoto && (
        <div
          className="backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.alt}
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="panel-enter relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-[#d4af37]/30 bg-[#0b110e] p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Tutup pratinjau foto"
              onClick={() => setActivePhoto(null)}
              className="fixed top-5 right-5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 bg-[#0b110e]/90 text-[#eef4f0] hover:border-[#d4af37]"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              referrerPolicy="no-referrer"
              className="h-auto w-full rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
