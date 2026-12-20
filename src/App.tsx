import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { EducationAndSkills } from './components/EducationAndSkills';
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
        <p className="font-display-serif text-2xl font-semibold text-[#d4af37]">Bayu Eka Putra</p>
        <p className="mt-2 text-sm text-[#a6b7ac]">Memuat data portofolio...</p>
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
    <div className="min-h-screen bg-[#0b110e] text-[#eef4f0]">
      <Navbar brandName={profile.nama} />
      <main>
        <HeroSection
          profile={profile}
          projectCount={projects.length}
          skillCount={skills.length}
        />
        <EducationAndSkills pendidikan={profile.pendidikan} skills={skills} />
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
  );
}
