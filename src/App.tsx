import { useCallback, useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { EducationAndSkills } from './components/EducationAndSkills';
import { ExperienceSection } from './components/ExperienceSection';
import { AchievementsSection } from './components/AchievementsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ApiLabSection } from './components/ApiLabSection';
import { ContactSection } from './components/ContactSection';
import type { Profile, Project, Skill } from './types/portfolio';

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const fetchProjects = useCallback(async () => {
    const res = await fetch('/api/projects');
    if (!res.ok) {
      throw new Error('Gagal memuat daftar proyek.');
    }
    const data = (await res.json()) as Project[];
    setProjects(data);
  }, []);

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [profileRes, skillsRes, projectsRes] = await Promise.all([
        fetch('/api/profile'),
        fetch('/api/skills'),
        fetch('/api/projects'),
      ]);

      if (!profileRes.ok || !skillsRes.ok || !projectsRes.ok) {
        throw new Error('Sebagian data portofolio tidak dapat dimuat dari API.');
      }

      const [profileData, skillsData, projectsData] = await Promise.all([
        profileRes.json() as Promise<Profile>,
        skillsRes.json() as Promise<Skill[]>,
        projectsRes.json() as Promise<Project[]>,
      ]);

      setProfile(profileData);
      setSkills(skillsData);
      setProjects(projectsData);
    } catch {
      setError('Gagal mengambil data portofolio dari server. Silakan muat ulang halaman.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0b110e] px-6 text-center">
        <p className="hero-rise font-display-serif text-2xl font-semibold text-[#d4af37]">
          Bayu Eka Putra
        </p>
        <div className="mt-4 h-[2px] w-36 overflow-hidden rounded-full bg-white/[0.08]">
          <div className="loading-sweep h-full w-1/2 rounded-full bg-gradient-to-r from-[#2e7d32] via-[#43a047] to-[#d4af37]" />
        </div>
        <p className="mt-3 text-xs text-[#a6b7ac]">Memuat data portofolio...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0b110e] px-6 text-center">
        <p className="font-display-serif text-2xl font-semibold text-[#eef4f0]">
          Portofolio Belum Tersedia
        </p>
        <p className="mt-2 max-w-md text-sm text-[#a6b7ac]">{error}</p>
        <button
          type="button"
          onClick={loadPortfolio}
          className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-[#d4af37] px-5 text-xs font-semibold text-[#0b110e] hover:bg-[#e5c455]"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0b110e] text-[#eef4f0]">
      {/* Ambient drifting emerald & gold light layers */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="ambient-emerald absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full bg-[#2e7d32] blur-[130px]" />
        <div className="ambient-gold absolute top-16 -right-28 h-[420px] w-[420px] rounded-full bg-[#d4af37] blur-[140px]" />
      </div>

      <div className="relative z-10">
      <Navbar brandName={profile.nama} />
      <main>
        <HeroSection
          profile={profile}
          projectCount={projects.length}
          skillCount={skills.length}
        />
        <EducationAndSkills pendidikan={profile.pendidikan} skills={skills} />
        <ExperienceSection
          ventures={profile.ekosistemUsaha}
          experiences={profile.pengalamanKerja}
        />
        <AchievementsSection
          prestasi={profile.prestasi}
          organisasi={profile.organisasi}
          fokusSaatIni={profile.fokusSaatIni}
          catatanPribadi={profile.catatanPribadi}
        />
        <ProjectsSection projects={projects} onRefresh={fetchProjects} />
        <ApiLabSection onProjectsChanged={fetchProjects} />
        <ContactSection profile={profile} />
      </main>
      <footer className="border-t border-white/[0.08] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-xs text-[#a6b7ac] sm:flex-row sm:px-6 lg:px-8">
          <p>
            © <span className="tabular-nums">2026</span> {profile.nama}
            <span className="mx-2 text-white/20" aria-hidden="true">·</span>
            {profile.institusi}
          </p>
          <div className="flex items-center gap-4">
            <a href="#profil" className="hover:text-[#d4af37]">Atas</a>
            <a href="#proyek" className="hover:text-[#d4af37]">Proyek</a>
            <a href="#uji-api" className="hover:text-[#d4af37]">Uji API</a>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="hover:text-[#d4af37]"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
      </div>

      {/* Smooth Floating Back-to-Top Button */}
      <button
        type="button"
        aria-label="Kembali ke atas"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed right-5 bottom-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d4af37]/40 bg-[#121c17]/90 text-[#d4af37] shadow-lg backdrop-blur-md transition-all duration-300 hover:border-[#d4af37] hover:bg-[#1a2820] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#d4af37] ${
          showTop
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : 'translate-y-4 opacity-0 pointer-events-none'
        }`}
      >
        <ArrowUp className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
