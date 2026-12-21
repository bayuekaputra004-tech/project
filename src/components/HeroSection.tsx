import { useEffect, useState } from 'react';
import { ArrowDownRight, Terminal } from 'lucide-react';
import { AnimatedCounter, Reveal } from './Reveal';
import type { Profile } from '../types/portfolio';

interface HeroSectionProps {
  profile: Profile;
  projectCount: number;
  skillCount: number;
}

export function HeroSection({ profile, projectCount, skillCount }: HeroSectionProps) {
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [displayText, setDisplayText] = useState(profile.taglineList[0] ?? '');
  const [isDeleting, setIsDeleting] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const list = profile.taglineList;
    if (!list.length) return;
    const current = list[taglineIndex % list.length];

    let timeout: number;
    if (!isDeleting && displayText === current) {
      timeout = window.setTimeout(() => setIsDeleting(true), 2400);
    } else if (isDeleting && displayText === '') {
      setIsDeleting(false);
      setTaglineIndex((prev) => (prev + 1) % list.length);
      return;
    } else {
      const speed = isDeleting ? 28 : 48;
      timeout = window.setTimeout(() => {
        setDisplayText(
          isDeleting
            ? current.slice(0, displayText.length - 1)
            : current.slice(0, displayText.length + 1)
        );
      }, speed);
    }

    return () => window.clearTimeout(timeout);
  }, [displayText, isDeleting, taglineIndex, profile.taglineList]);

  return (
    <section id="profil" className="scroll-mt-20 pt-12 pb-14 lg:pt-20 lg:pb-18">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Typographic Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="hero-rise mb-4 text-sm text-[#a6b7ac]" style={{ animationDelay: '60ms' }}>
              <span>{profile.institusi}</span>
              <span className="mx-2 text-[#d4af37]/60" aria-hidden="true">·</span>
              <span>{profile.semester}</span>
            </p>

            <h1
              className="hero-rise font-display-serif text-[clamp(2.5rem,5vw,4.15rem)] font-semibold leading-[1.08] tracking-tight text-[#eef4f0]"
              style={{ animationDelay: '140ms' }}
            >
              {profile.nama}
            </h1>

            <p
              className="hero-rise mt-4 min-h-[1.85rem] text-lg font-medium text-[#d4af37] sm:text-xl"
              style={{ animationDelay: '220ms' }}
            >
              <span>{displayText}</span>
              <span
                className="cursor-blink ml-1 inline-block h-[1.05em] w-[2px] bg-[#d4af37] align-text-bottom"
                aria-hidden="true"
              />
            </p>

            <p
              className="hero-rise mt-6 max-w-[60ch] text-[15px] leading-[1.7] text-[#a6b7ac] sm:text-base"
              style={{ animationDelay: '300ms' }}
            >
              {profile.deskripsiSingkat}
            </p>

            <div className="hero-rise mt-8 flex flex-wrap items-center gap-4" style={{ animationDelay: '380ms' }}>
              <a
                href="#proyek"
                className="group inline-flex h-11 items-center gap-2 rounded-md bg-[#d4af37] px-6 text-sm font-semibold text-[#0b110e] whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e5c455] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
              >
                Lihat Proyek
                <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden="true" />
              </a>
              <a
                href="#uji-api"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-white/15 bg-[#121c17] px-5 text-sm font-medium text-[#eef4f0] whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d4af37]/60 hover:text-[#d4af37] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
              >
                <Terminal className="h-4 w-4" aria-hidden="true" />
                Uji Endpoint API
              </a>
            </div>

            <div
              className="hero-rise mt-9 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/[0.08] pt-6 text-sm text-[#a6b7ac]"
              style={{ animationDelay: '460ms' }}
            >
              {profile.tautanSosial.map((social, idx) => (
                <span key={social.label} className="inline-flex items-center gap-3">
                  {idx > 0 && (
                    <span className="text-white/20" aria-hidden="true">·</span>
                  )}
                  <a
                    href={social.url}
                    target={social.url.startsWith('http') ? '_blank' : undefined}
                    rel={social.url.startsWith('http') ? 'noreferrer noopener' : undefined}
                    className="transition-colors duration-150 hover:text-[#d4af37]"
                  >
                    {social.label}
                  </a>
                </span>
              ))}
              <span className="text-white/20" aria-hidden="true">·</span>
              <span>{profile.lokasi}</span>
            </div>
          </div>

          {/* Right Portrait Column */}
          <div className="hero-portrait-in lg:col-span-5">
            <div className="portrait-glow group flex h-full flex-col overflow-hidden rounded-xl border border-[#d4af37]/25 bg-[#121c17]">
              <div className="relative aspect-[3/4] w-full flex-1 overflow-hidden bg-[#18261f] lg:aspect-auto lg:min-h-[420px]">
                {!imgError && profile.fotoUrl ? (
                  <img
                    src={profile.fotoUrl}
                    alt={`Potret ${profile.nama}`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#18261f] to-[#0b110e] p-8 text-center">
                    <span className="font-display-serif text-5xl font-semibold text-[#d4af37]">
                      {profile.nama
                        .split(' ')
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join('')}
                    </span>
                    <span className="mt-3 text-sm text-[#a6b7ac]">{profile.nama}</span>
                  </div>
                )}
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#121c17]/75 to-transparent"
                  aria-hidden="true"
                />
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/[0.08] px-5 py-4 text-sm">
                <div>
                  <dt className="text-xs text-[#a6b7ac]">NIM</dt>
                  <dd className="mt-0.5 font-medium text-[#eef4f0] tabular-nums">{profile.nim}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#a6b7ac]">Mata Kuliah</dt>
                  <dd className="mt-0.5 font-medium text-[#eef4f0]">{profile.mataKuliah}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-[#a6b7ac]">Program Studi</dt>
                  <dd className="mt-0.5 font-medium text-[#eef4f0]">{profile.programStudi}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Full-width summary strip below hero split */}
        <Reveal variant="up" delay={120}>
          <dl className="mt-14 grid grid-cols-2 gap-6 border-y border-white/[0.08] py-7 lg:grid-cols-4">
            <div>
              <dt className="text-xs text-[#a6b7ac]">Keahlian Tercatat</dt>
              <dd className="mt-1 font-display-serif text-2xl font-semibold text-[#eef4f0] tabular-nums sm:text-3xl">
                <AnimatedCounter value={skillCount} />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#a6b7ac]">Proyek Portofolio</dt>
              <dd className="mt-1 font-display-serif text-2xl font-semibold text-[#eef4f0] tabular-nums sm:text-3xl">
                <AnimatedCounter value={projectCount} />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#a6b7ac]">Endpoint REST Aktif</dt>
              <dd className="mt-1 font-display-serif text-2xl font-semibold text-[#d4af37] tabular-nums sm:text-3xl">
                <AnimatedCounter value={9} />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#a6b7ac]">Usaha &amp; Pengalaman</dt>
              <dd className="mt-1 font-display-serif text-2xl font-semibold text-[#eef4f0] tabular-nums sm:text-3xl">
                <AnimatedCounter value={profile.ekosistemUsaha.length + profile.pengalamanKerja.length} />
              </dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
