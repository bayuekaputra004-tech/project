import { useEffect, useRef, useState } from 'react';
import { Reveal } from './Reveal';
import type { EducationItem, Skill } from '../types/portfolio';

interface EducationAndSkillsProps {
  pendidikan: EducationItem[];
  skills: Skill[];
}

export function EducationAndSkills({ pendidikan, skills }: EducationAndSkillsProps) {
  const skillsRef = useRef<HTMLDivElement>(null);
  const [barsReady, setBarsReady] = useState(false);

  useEffect(() => {
    const node = skillsRef.current;
    if (!node) return;
    if (!('IntersectionObserver' in window)) {
      setBarsReady(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setBarsReady(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Pendidikan */}
          <div id="pendidikan" className="scroll-mt-24 lg:col-span-5">
            <Reveal variant="up">
              <p className="text-xs font-medium text-[#d4af37]">Latar Belakang Akademik</p>
              <h2 className="mt-2 font-display-serif text-3xl font-semibold tracking-tight text-[#eef4f0]">
                Riwayat Pendidikan
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#a6b7ac]">
                Jalur pendidikan yang membentuk dasar rekayasa perangkat lunak, pemrograman backend, serta pengelolaan ekosistem usaha berbasis teknologi.
              </p>
            </Reveal>

            <ol className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {pendidikan.map((item, idx) => (
                <li key={item.id} className="py-4">
                  <Reveal variant="left" delay={idx * 65}>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-display-serif text-base font-medium text-[#d4af37] tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span className="text-xs text-[#a6b7ac]">{item.periode}</span>
                    </div>
                    <h3 className="mt-1.5 text-[15px] font-semibold text-[#eef4f0]">
                      {item.institusi}
                    </h3>
                    <p className="mt-0.5 text-sm font-medium text-[#8ce99a]">{item.jenjang}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#a6b7ac]">
                      {item.keterangan}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>

          {/* Keahlian */}
          <div id="keahlian" ref={skillsRef} className="scroll-mt-24 lg:col-span-7">
            <Reveal variant="up">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#d4af37]">Kompetensi Teknis</p>
                  <h2 className="mt-2 font-display-serif text-3xl font-semibold tracking-tight text-[#eef4f0]">
                    Keahlian &amp; Penguasaan
                  </h2>
                </div>
                <p className="text-xs text-[#a6b7ac] tabular-nums">
                  {skills.length} bidang utama
                </p>
              </div>
            </Reveal>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {skills.map((skill, idx) => {
                const targetWidth = Math.min(100, Math.max(0, skill.tingkat));
                return (
                  <Reveal key={skill.id} variant="up" delay={idx * 75}>
                    <div className="card-lift flex h-full flex-col justify-between rounded-xl border border-white/[0.08] bg-[#121c17] p-5 hover:border-[#d4af37]/30">
                      <div>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-xs text-[#a6b7ac]">{skill.kategori}</span>
                          <span className="font-code text-sm font-semibold text-[#d4af37] tabular-nums">
                            {skill.tingkat}%
                          </span>
                        </div>
                        <h3 className="mt-2 text-base font-semibold text-[#eef4f0]">{skill.nama}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#a6b7ac]">
                          {skill.keterangan}
                        </p>
                      </div>

                      <div
                        className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
                        role="progressbar"
                        aria-valuenow={skill.tingkat}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Tingkat penguasaan ${skill.nama}`}
                      >
                        <div
                          className="h-full origin-left rounded-full bg-gradient-to-r from-[#2e7d32] via-[#43a047] to-[#d4af37] transition-all duration-1000 ease-out"
                          style={{
                            width: barsReady ? `${targetWidth}%` : '0%',
                            transitionDelay: `${120 + idx * 85}ms`,
                          }}
                        />
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
