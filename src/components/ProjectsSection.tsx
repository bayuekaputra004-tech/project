import { useEffect, useState, FormEvent } from 'react';
import {
  ArrowUpRight,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  X,
  Check,
  Code2,
} from 'lucide-react';
import { Reveal } from './Reveal';
import type { Project, ProjectCategory, ProjectInput, ApiErrorResponse } from '../types/portfolio';

interface ProjectsSectionProps {
  projects: Project[];
  onRefresh: () => Promise<void>;
}

const FILTER_OPTIONS: readonly ('Semua' | ProjectCategory)[] = [
  'Semua',
  'Agri-Tech',
  'Sistem Web',
  'REST API',
  'Usaha & UMKM',
];

const CATEGORY_OPTIONS: readonly ProjectCategory[] = [
  'Agri-Tech',
  'Sistem Web',
  'REST API',
  'Usaha & UMKM',
];

function isSafeExternalHref(url?: string): boolean {
  if (!url) return false;
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function ProjectVisual({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);

  if (project.gambarUrl && !failed) {
    const isLightLogoAsset =
      project.gambarUrl.includes('image_157e20e4.png') ||
      project.gambarUrl.includes('image_ba915065.png');
    const isDarkLogoAsset = project.gambarUrl.includes('image_1f55fcf2.png');
    if (isLightLogoAsset || isDarkLogoAsset) {
      return (
        <div
          className={`flex h-full w-full items-center justify-center p-4 ${
            isDarkLogoAsset ? 'bg-[#0b1322]' : 'bg-[#f4f5f2]'
          }`}
        >
          <img
            src={project.gambarUrl}
            alt={`Logo ${project.judul}`}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full max-h-52 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.04]"
          />
        </div>
      );
    }
    return (
      <img
        src={project.gambarUrl}
        alt={project.judul}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    );
  }

  // Refined typographic architectural visual for API / image-free projects
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#18261f] via-[#121c17] to-[#0b110e] p-6">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #d4af37 1px, transparent 1px), linear-gradient(to bottom, #d4af37 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
        aria-hidden="true"
      />
      <div className="relative flex items-center justify-between text-xs text-[#a6b7ac]">
        <span className="font-code">#{String(project.id).padStart(2, '0')}</span>
        <Code2 className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
      </div>
      <div className="relative space-y-1.5 font-code text-xs">
        <p className="text-[#8ce99a]">GET /api/projects/{project.id}</p>
        <p className="text-[#eef4f0]/90 truncate">{'{'} "kategori": "{project.kategori}" {'}'}</p>
        <p className="text-[#d4af37]/90">HTTP/1.1 200 OK</p>
      </div>
    </div>
  );
}

export function ProjectsSection({ projects, onRefresh }: ProjectsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<'Semua' | ProjectCategory>('Semua');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formState, setFormState] = useState<ProjectInput>({
    judul: '',
    deskripsi: '',
    teknologi: '',
    kategori: 'Sistem Web',
    tahun: '2026',
    peran: 'Pengembang Utama',
    status: 'Aktif',
    tautan: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formBannerError, setFormBannerError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
        setFormOpen(false);
        setConfirmDeleteId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!feedbackMessage) return;
    const timer = window.setTimeout(() => setFeedbackMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  const filteredProjects =
    activeFilter === 'Semua'
      ? projects
      : projects.filter((p) => p.kategori === activeFilter);

  const openCreateModal = () => {
    setEditingId(null);
    setFormState({
      judul: '',
      deskripsi: '',
      teknologi: '',
      kategori: 'Sistem Web',
      tahun: '2026',
      peran: 'Pengembang Utama',
      status: 'Aktif',
      tautan: '',
    });
    setFormErrors({});
    setFormBannerError('');
    setFormOpen(true);
  };

  const openEditModal = (project: Project) => {
    setSelectedProject(null);
    setConfirmDeleteId(null);
    setEditingId(project.id);
    setFormState({
      judul: project.judul,
      deskripsi: project.deskripsi,
      teknologi: project.teknologi,
      kategori: project.kategori,
      tahun: project.tahun,
      peran: project.peran,
      status: project.status,
      tautan: project.tautan ?? '',
    });
    setFormErrors({});
    setFormBannerError('');
    setFormOpen(true);
  };

  const handleSaveProject = async (event: FormEvent) => {
    event.preventDefault();
    setFormErrors({});
    setFormBannerError('');
    setIsSaving(true);

    try {
      const endpoint = editingId !== null ? `/api/projects/${editingId}` : '/api/projects';
      const method = editingId !== null ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
      });

      if (!response.ok) {
        const errPayload = (await response.json()) as ApiErrorResponse;
        setFormBannerError(errPayload.pesan || 'Gagal menyimpan data proyek.');
        if (errPayload.detail) {
          setFormErrors(errPayload.detail);
        }
        return;
      }

      await onRefresh();
      setFormOpen(false);
      setFeedbackMessage(
        editingId !== null
          ? 'Proyek berhasil diperbarui melalui PUT /api/projects.'
          : 'Proyek baru berhasil ditambahkan melalui POST /api/projects.'
      );
    } catch {
      setFormBannerError('Tidak dapat terhubung ke server API.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProject = async (id: number) => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (response.status === 204 || response.ok) {
        await onRefresh();
        setSelectedProject(null);
        setConfirmDeleteId(null);
        setFeedbackMessage('Proyek berhasil dihapus melalui DELETE /api/projects.');
      } else {
        setFeedbackMessage('Gagal menghapus proyek. Data mungkin sudah tidak tersedia.');
      }
    } catch {
      setFeedbackMessage('Terjadi gangguan jaringan saat menghapus proyek.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section id="proyek" className="scroll-mt-20 py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal variant="up">
            <div>
              <p className="text-xs font-medium text-[#d4af37]">Portofolio &amp; Studi Kasus</p>
              <h2 className="mt-2 font-display-serif text-3xl font-semibold tracking-tight text-[#eef4f0] sm:text-4xl">
                Proyek Pilihan
              </h2>
              <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-[#a6b7ac]">
                Seluruh daftar proyek ini diambil secara dinamis dari endpoint REST{' '}
                <span className="font-code text-xs text-[#dce8e0]">/api/projects</span> dan mendukung operasi tambah, ubah, serta hapus.
              </p>
            </div>
          </Reveal>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-md bg-[#d4af37] px-4 text-xs font-semibold text-[#0b110e] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#e5c455] md:self-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Proyek
          </button>
        </div>

        {/* Interactive filter bar (functional segmented buttons) */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#121c17] p-1" role="tablist" aria-label="Filter kategori proyek">
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(option)}
                  className={`h-9 rounded-md px-3.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#d4af37] ${
                    isActive
                      ? 'bg-[#1f3127] text-[#d4af37]'
                      : 'text-[#a6b7ac] hover:text-[#eef4f0]'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-[#a6b7ac] tabular-nums">
            Menampilkan {filteredProjects.length} dari {projects.length} proyek
          </span>
        </div>

        {feedbackMessage && (
          <div
            role="status"
            className="panel-enter mt-5 flex items-center gap-2.5 rounded-lg border border-[#43a047]/40 bg-[#18261f] px-4 py-3 text-sm text-[#dce8e0]"
          >
            <Check className="h-4 w-4 shrink-0 text-[#8ce99a]" aria-hidden="true" />
            <span>{feedbackMessage}</span>
          </div>
        )}

        {/* Project Grid */}
        {filteredProjects.length === 0 ? (
          <div className="mt-8 rounded-xl border border-white/[0.08] bg-[#121c17] px-6 py-14 text-center">
            <p className="text-base font-medium text-[#eef4f0]">
              Belum ada proyek pada kategori {activeFilter}.
            </p>
            <p className="mt-2 text-sm text-[#a6b7ac]">
              Pilih kategori lain atau tambahkan proyek baru melalui tombol Tambah Proyek.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredProjects.map((project, idx) => (
              <Reveal key={project.id} variant="up" delay={(idx % 2) * 85}>
              <article
                onClick={() => {
                  setSelectedProject(project);
                  setConfirmDeleteId(null);
                }}
                className="card-lift group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#121c17] hover:border-[#d4af37]/35"
              >
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-white/[0.06] bg-[#18261f]">
                  <ProjectVisual project={project} />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3 text-xs text-[#a6b7ac]">
                      <span>
                        {project.kategori}
                        <span className="mx-2 text-white/20" aria-hidden="true">·</span>
                        <span className="tabular-nums">{project.tahun}</span>
                        <span className="mx-2 text-white/20" aria-hidden="true">·</span>
                        <span>{project.status}</span>
                      </span>
                      <span className="font-code text-[#d4af37]/80 tabular-nums">ID {project.id}</span>
                    </div>

                    <h3 className="mt-3 font-display-serif text-xl font-semibold text-[#eef4f0] transition-colors group-hover:text-[#d4af37]">
                      {project.judul}
                    </h3>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#a6b7ac]">
                      {project.deskripsi}
                    </p>
                  </div>

                  <div className="mt-5 flex items-end justify-between gap-4 border-t border-white/[0.08] pt-4">
                    <p className="text-xs text-[#dce8e0]/85">{project.teknologi}</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProject(project);
                        setConfirmDeleteId(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#d4af37] whitespace-nowrap shrink-0 hover:underline focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                    >
                      Detail
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedProject && (
        <div
          className="backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-project-title"
          onClick={() => {
            setSelectedProject(null);
            setConfirmDeleteId(null);
          }}
        >
          <div
            className="panel-enter max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#d4af37]/30 bg-[#121c17]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/[0.08] bg-[#18261f]">
              <ProjectVisual project={selectedProject} />
              <button
                type="button"
                aria-label="Tutup detail proyek"
                onClick={() => {
                  setSelectedProject(null);
                  setConfirmDeleteId(null);
                }}
                className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-md bg-[#0b110e]/85 text-[#eef4f0] border border-white/15 hover:border-[#d4af37]/60 focus-visible:outline-2 focus-visible:outline-[#d4af37]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              <p className="text-xs text-[#a6b7ac]">
                <span>{selectedProject.kategori}</span>
                <span className="mx-2 text-white/25" aria-hidden="true">·</span>
                <span className="tabular-nums">{selectedProject.tahun}</span>
                <span className="mx-2 text-white/25" aria-hidden="true">·</span>
                <span>{selectedProject.peran}</span>
                <span className="mx-2 text-white/25" aria-hidden="true">·</span>
                <span className="font-code tabular-nums">ID {selectedProject.id}</span>
              </p>

              <h3
                id="detail-project-title"
                className="mt-2 font-display-serif text-2xl font-semibold text-[#eef4f0] sm:text-3xl"
              >
                {selectedProject.judul}
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-[#a6b7ac] sm:text-[15px]">
                {selectedProject.deskripsi}
              </p>

              <div className="mt-6 border-t border-white/[0.08] pt-5">
                <p className="text-xs text-[#a6b7ac]">Teknologi yang Dipakai</p>
                <p className="mt-1.5 text-sm font-medium text-[#eef4f0]">
                  {selectedProject.teknologi}
                </p>
              </div>

              {confirmDeleteId === selectedProject.id ? (
                <div className="mt-6 rounded-lg border border-red-400/30 bg-red-950/30 p-4">
                  <p className="text-sm text-[#eef4f0]">
                    Hapus proyek <strong>{selectedProject.judul}</strong> melalui{' '}
                    <span className="font-code text-xs">DELETE /api/projects/{selectedProject.id}</span>?
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDeleteProject(selectedProject.id)}
                      className="inline-flex h-10 items-center justify-center rounded-md bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-60"
                    >
                      {isDeleting ? 'Menghapus...' : 'Ya, Hapus Proyek'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="inline-flex h-10 items-center justify-center rounded-md border border-white/15 px-4 text-xs font-medium text-[#dce8e0] hover:border-white/30"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(selectedProject)}
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-[#d4af37]/40 bg-[#18261f] px-4 text-xs font-semibold text-[#d4af37] hover:bg-[#1f3127]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Ubah Proyek
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedProject.id)}
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-white/12 px-4 text-xs font-medium text-red-300 hover:border-red-400/40 hover:bg-red-950/25"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Hapus
                    </button>
                  </div>

                  {isSafeExternalHref(selectedProject.tautan) && (
                    <a
                      href={selectedProject.tautan}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex h-10 items-center gap-2 rounded-md bg-[#d4af37] px-4 text-xs font-semibold text-[#0b110e] hover:bg-[#e5c455]"
                    >
                      Buka Repositori
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Form Modal */}
      {formOpen && (
        <div
          className="backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="form-project-title"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="panel-enter max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#d4af37]/30 bg-[#121c17] p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-code text-xs text-[#d4af37]">
                  {editingId !== null ? `PUT /api/projects/${editingId}` : 'POST /api/projects'}
                </p>
                <h3
                  id="form-project-title"
                  className="mt-1 font-display-serif text-2xl font-semibold text-[#eef4f0]"
                >
                  {editingId !== null ? 'Ubah Data Proyek' : 'Tambah Proyek Baru'}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup formulir proyek"
                onClick={() => setFormOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 text-[#dce8e0] hover:border-[#d4af37]/50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formBannerError && (
              <div className="mt-4 rounded-lg border border-red-400/35 bg-red-950/35 px-4 py-3 text-sm text-red-200">
                {formBannerError}
              </div>
            )}

            <form onSubmit={handleSaveProject} className="mt-5 space-y-4" noValidate>
              <div>
                <label htmlFor="proj-judul" className="block text-xs font-medium text-[#dce8e0]">
                  Judul Proyek *
                </label>
                <input
                  id="proj-judul"
                  type="text"
                  value={formState.judul}
                  onChange={(e) => setFormState((s) => ({ ...s, judul: e.target.value }))}
                  placeholder="Misalnya: Sistem Monitoring Panen Sawit"
                  className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#0b110e] px-3.5 text-sm text-[#eef4f0] placeholder:text-[#a6b7ac]/60 focus:border-[#d4af37] focus:outline-none"
                />
                {formErrors.judul && (
                  <p className="mt-1 text-xs text-red-300">{formErrors.judul}</p>
                )}
              </div>

              <div>
                <label htmlFor="proj-deskripsi" className="block text-xs font-medium text-[#dce8e0]">
                  Deskripsi *
                </label>
                <textarea
                  id="proj-deskripsi"
                  rows={3}
                  value={formState.deskripsi}
                  onChange={(e) => setFormState((s) => ({ ...s, deskripsi: e.target.value }))}
                  placeholder="Jelaskan fungsi utama, masalah yang diselesaikan, dan manfaat sistem."
                  className="mt-1.5 w-full rounded-md border border-white/15 bg-[#0b110e] px-3.5 py-2.5 text-sm text-[#eef4f0] placeholder:text-[#a6b7ac]/60 focus:border-[#d4af37] focus:outline-none"
                />
                {formErrors.deskripsi && (
                  <p className="mt-1 text-xs text-red-300">{formErrors.deskripsi}</p>
                )}
              </div>

              <div>
                <label htmlFor="proj-teknologi" className="block text-xs font-medium text-[#dce8e0]">
                  Teknologi yang Dipakai *
                </label>
                <input
                  id="proj-teknologi"
                  type="text"
                  value={formState.teknologi}
                  onChange={(e) => setFormState((s) => ({ ...s, teknologi: e.target.value }))}
                  placeholder="Spring Boot, Thymeleaf, REST API, MySQL"
                  className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#0b110e] px-3.5 text-sm text-[#eef4f0] placeholder:text-[#a6b7ac]/60 focus:border-[#d4af37] focus:outline-none"
                />
                {formErrors.teknologi && (
                  <p className="mt-1 text-xs text-red-300">{formErrors.teknologi}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="proj-kategori" className="block text-xs font-medium text-[#dce8e0]">
                    Kategori
                  </label>
                  <select
                    id="proj-kategori"
                    value={formState.kategori}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, kategori: e.target.value as ProjectCategory }))
                    }
                    className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#0b110e] px-3.5 text-sm text-[#eef4f0] focus:border-[#d4af37] focus:outline-none"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="proj-tahun" className="block text-xs font-medium text-[#dce8e0]">
                    Tahun
                  </label>
                  <input
                    id="proj-tahun"
                    type="text"
                    value={formState.tahun}
                    onChange={(e) => setFormState((s) => ({ ...s, tahun: e.target.value }))}
                    placeholder="2026"
                    className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#0b110e] px-3.5 text-sm text-[#eef4f0] tabular-nums focus:border-[#d4af37] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="proj-tautan" className="block text-xs font-medium text-[#dce8e0]">
                  Tautan Repositori (opsional)
                </label>
                <input
                  id="proj-tautan"
                  type="url"
                  value={formState.tautan ?? ''}
                  onChange={(e) => setFormState((s) => ({ ...s, tautan: e.target.value }))}
                  placeholder="https://github.com/bayuekaputra004-tech/nama-proyek"
                  className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#0b110e] px-3.5 text-sm text-[#eef4f0] placeholder:text-[#a6b7ac]/60 focus:border-[#d4af37] focus:outline-none"
                />
                {formErrors.tautan && (
                  <p className="mt-1 text-xs text-red-300">{formErrors.tautan}</p>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-white/[0.08] pt-5">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-md border border-white/15 px-4 text-xs font-medium text-[#dce8e0] hover:border-white/30"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex h-10 items-center justify-center rounded-md bg-[#d4af37] px-5 text-xs font-semibold text-[#0b110e] hover:bg-[#e5c455] disabled:opacity-60"
                >
                  {isSaving
                    ? 'Menyimpan...'
                    : editingId !== null
                      ? 'Simpan Perubahan'
                      : 'Simpan Proyek'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
