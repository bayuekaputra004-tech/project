import express, { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  Profile,
  Skill,
  Project,
  ProjectCategory,
  ContactResponse,
} from './src/types/portfolio.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_CATEGORIES: readonly ProjectCategory[] = [
  'Agri-Tech',
  'Sistem Web',
  'REST API',
  'Usaha & UMKM',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isSafeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed === '') return true;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function parsePositiveId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const num = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(num) || num <= 0) return null;
  return num;
}

function validateProjectPayload(body: unknown): {
  valid: boolean;
  data?: {
    judul: string;
    deskripsi: string;
    teknologi: string;
    kategori: ProjectCategory;
    tahun: string;
    peran: string;
    status: string;
    gambarUrl: string;
    tautan?: string;
  };
  errors?: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const payload = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};

  const judul = typeof payload.judul === 'string' ? payload.judul.trim() : '';
  const deskripsi = typeof payload.deskripsi === 'string' ? payload.deskripsi.trim() : '';
  const teknologi = typeof payload.teknologi === 'string' ? payload.teknologi.trim() : '';
  const rawKategori = typeof payload.kategori === 'string' ? payload.kategori.trim() : 'Sistem Web';
  const tahun = typeof payload.tahun === 'string' && payload.tahun.trim() ? payload.tahun.trim().slice(0, 12) : '2026';
  const peran = typeof payload.peran === 'string' && payload.peran.trim() ? payload.peran.trim().slice(0, 80) : 'Pengembang Utama';
  const status = typeof payload.status === 'string' && payload.status.trim() ? payload.status.trim().slice(0, 40) : 'Aktif';
  const gambarUrl = typeof payload.gambarUrl === 'string' ? payload.gambarUrl.trim() : '';
  const tautan = typeof payload.tautan === 'string' ? payload.tautan.trim() : '';

  if (!judul) {
    errors.judul = 'Judul proyek wajib diisi.';
  } else if (judul.length > 120) {
    errors.judul = 'Judul proyek maksimal 120 karakter.';
  }

  if (!deskripsi) {
    errors.deskripsi = 'Deskripsi proyek wajib diisi.';
  } else if (deskripsi.length > 1000) {
    errors.deskripsi = 'Deskripsi proyek maksimal 1000 karakter.';
  }

  if (!teknologi) {
    errors.teknologi = 'Teknologi yang dipakai wajib diisi.';
  } else if (teknologi.length > 200) {
    errors.teknologi = 'Teknologi maksimal 200 karakter.';
  }

  const kategori: ProjectCategory = ALLOWED_CATEGORIES.includes(rawKategori as ProjectCategory)
    ? (rawKategori as ProjectCategory)
    : 'Sistem Web';

  if (gambarUrl && !isSafeUrl(gambarUrl)) {
    errors.gambarUrl = 'URL gambar hanya mendukung http, https, atau jalur lokal.';
  }

  if (tautan && !isSafeUrl(tautan)) {
    errors.tautan = 'Tautan proyek hanya mendukung http, https, atau jalur lokal.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      judul,
      deskripsi,
      teknologi,
      kategori,
      tahun,
      peran,
      status,
      gambarUrl,
      ...(tautan ? { tautan } : {}),
    },
  };
}

// Data in-memory sesuai spesifikasi tugas (Profile, Skill, Project, ContactMessage)
const profileData: Profile = {
  nama: 'Bayu Eka Putra',
  nim: '2025.03.0014',
  programStudi: 'Teknologi Rekayasa Perangkat Lunak',
  institusi: 'Politeknik Kelapa Sawit Citra Widya Edukasi',
  semester: 'Semester 3',
  mataKuliah: 'Pemrograman Terapan',
  lokasi: 'Bekasi, Jawa Barat',
  fotoUrl: '/src/assets/images/bayu_portrait_1797790328084.jpg',
  email: 'bayu.ekaputra@contoh.id',
  githubUrl: 'https://github.com/bayuekaputra004-tech/fortofolio-bayu-eka-putra',
  deskripsiSingkat:
    'Mahasiswa Politeknik Kelapa Sawit Citra Widya Edukasi sekaligus penggiat ekosistem usaha agrikultur dan digitalisasi UMKM. Berfokus membangun aplikasi web berbasis arsitektur MVC, RESTful API yang rapi, serta solusi teknologi praktis untuk rantai pasok perkebunan modern.',
  taglineList: [
    'Mahasiswa Teknologi Rekayasa Perangkat Lunak',
    'Pengembang Backend Spring Boot & REST API',
    'Pembangun Ekosistem Usaha & Solusi Agri-Tech',
  ],
  pendidikan: [
    {
      id: 1,
      institusi: 'Politeknik Kelapa Sawit Citra Widya Edukasi',
      jenjang: 'D4 Teknologi Rekayasa Perangkat Lunak',
      periode: '2025 – Sekarang',
      keterangan:
        'Mendalami arsitektur MVC, pengembangan RESTful API dengan Spring Boot, basis data relasional, serta rekayasa sistem perkebunan.',
    },
    {
      id: 2,
      institusi: 'SMA / SMK Negeri Unggulan',
      jenjang: 'Rekayasa Perangkat Lunak / IPA',
      periode: '2022 – 2025',
      keterangan:
        'Fondasi pemrograman web, logika algoritma, administrasi jaringan dasar, dan kepemimpinan kegiatan kewirausahaan siswa.',
    },
  ],
  tautanSosial: [
    { label: 'GitHub', url: 'https://github.com/bayuekaputra004-tech/fortofolio-bayu-eka-putra', handle: '@bayuekaputra004-tech' },
    { label: 'LinkedIn', url: 'https://linkedin.com/in/bayuekaputra', handle: 'in/bayuekaputra' },
    { label: 'Email', url: 'mailto:bayu.ekaputra@contoh.id', handle: 'bayu.ekaputra@contoh.id' },
  ],
};

const skillsData: Skill[] = [
  {
    id: 1,
    nama: 'Java & Spring Boot',
    kategori: 'Backend',
    tingkat: 88,
    keterangan: 'Pembuatan controller MVC, RESTful API, validasi request, dan struktur service berlapis.',
  },
  {
    id: 2,
    nama: 'HTML, CSS & Responsive UI',
    kategori: 'Frontend',
    tingkat: 92,
    keterangan: 'Penyusunan antarmuka portofolio dan dashboard yang rapi, ringan, serta nyaman di perangkat seluler.',
  },
  {
    id: 3,
    nama: 'RESTful API & Pengujian HTTPie',
    kategori: 'API & Pengujian',
    tingkat: 86,
    keterangan: 'Perancangan operasi CRUD (GET, POST, PUT, DELETE) dan dokumentasi pengujian endpoint dengan status HTTP tepat.',
  },
  {
    id: 4,
    nama: 'Basis Data SQL & Pemodelan Data',
    kategori: 'Database',
    tingkat: 82,
    keterangan: 'Perancangan tabel terstruktur, relasi entitas, serta pengolahan kueri untuk MySQL dan H2.',
  },
  {
    id: 5,
    nama: 'TypeScript & React',
    kategori: 'Frontend',
    tingkat: 80,
    keterangan: 'Pengembangan antarmuka interaktif berbasis komponen dengan integrasi data JSON dari REST API.',
  },
  {
    id: 6,
    nama: 'Git & Manajemen Ekosistem Usaha',
    kategori: 'Kolaborasi & Bisnis',
    tingkat: 85,
    keterangan: 'Alur kerja repositori GitHub, dokumentasi README, serta pemetaan katalog produk dan operasional UMKM.',
  },
];

let nextProjectId = 5;
const projectsData: Project[] = [
  {
    id: 1,
    judul: 'Sistem Grading Tandan Buah Segar',
    deskripsi:
      'Aplikasi web pencatatan mutu dan sortasi tandan buah segar (TBS) kelapa sawit di lapangan. Mendukung klasifikasi fraksi kematangan, rekap berat harian, serta ekspor laporan untuk unit pabrik dan mitra petani.',
    teknologi: 'Spring Boot, Thymeleaf, REST API, MySQL',
    kategori: 'Agri-Tech',
    tahun: '2026',
    peran: 'Backend & Perancang Data',
    status: 'Selesai',
    gambarUrl: '/src/assets/images/project_sawit_grade_1797790330374.jpg',
    tautan: 'https://github.com/bayuekaputra004-tech/fortofolio-bayu-eka-putra',
  },
  {
    id: 2,
    judul: 'Sistem Absensi Praktikum Berbasis Web',
    deskripsi:
      'Platform manajemen kehadiran mahasiswa dan asisten laboratorium berbasis arsitektur MVC. Menyediakan pencatatan jam masuk, riwayat kehadiran per mata kuliah, validasi formulir, dan endpoint JSON siap uji dengan HTTPie.',
    teknologi: 'Java 21, Spring Boot, Maven, Validation',
    kategori: 'Sistem Web',
    tahun: '2026',
    peran: 'Pengembang Full-Stack',
    status: 'Aktif',
    gambarUrl: '/src/assets/images/project_absensi_web_1797790329611.jpg',
    tautan: 'https://github.com/bayuekaputra004-tech/fortofolio-bayu-eka-putra',
  },
  {
    id: 3,
    judul: 'Katalog Ekosistem Usaha Agrikultur',
    deskripsi:
      'Ruang etalase digital terpadu untuk memasarkan produk olahan pertanian lokal, mulai dari kopi sangrai, minyak nabati kemasan, hingga paket distribusi UMKM. Dirancang dengan katalog cepat dan integrasi formulir pemesanan.',
    teknologi: 'React, TypeScript, Express, Tailwind CSS',
    kategori: 'Usaha & UMKM',
    tahun: '2025',
    peran: 'Inisiator & Frontend Developer',
    status: 'Aktif',
    gambarUrl: '/src/assets/images/project_umkm_eco_1797790330272.jpg',
    tautan: 'https://github.com/bayuekaputra004-tech/fortofolio-bayu-eka-putra',
  },
  {
    id: 4,
    judul: 'API Inventaris Pupuk & Sarana Kebun',
    deskripsi:
      'Layanan RESTful API murni untuk mengelola stok pupuk, herbisida, dan perlengkapan perawatan kebun. Mendukung operasi CRUD penuh, pencarian berdasarkan kategori dengan query parameter, serta penanganan kode status 200, 201, 204, 400, dan 404.',
    teknologi: 'Spring Boot, @RestController, HTTPie, H2',
    kategori: 'REST API',
    tahun: '2026',
    peran: 'API Architect',
    status: 'Selesai',
    gambarUrl: '',
    tautan: 'https://github.com/bayuekaputra004-tech/fortofolio-bayu-eka-putra',
  },
];

interface StoredContactMessage {
  id: number;
  nama: string;
  email: string;
  pesan: string;
  waktu: string;
}

let nextContactId = 1;
const contactMessages: StoredContactMessage[] = [];

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Handle malformed JSON body cleanly with 400
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        pesan: 'Format JSON tidak valid. Periksa kembali isi body permintaan Anda.',
      });
      return;
    }
    next(err);
  });

  // GET /api/profile
  app.get('/api/profile', (_req: Request, res: Response) => {
    res.status(200).json(profileData);
  });

  // GET /api/skills
  app.get('/api/skills', (_req: Request, res: Response) => {
    res.status(200).json(skillsData);
  });

  // GET /api/projects (optional ?kategori= query filter matching Spring @RequestParam pattern)
  app.get('/api/projects', (req: Request, res: Response) => {
    const rawKategori = typeof req.query.kategori === 'string' ? req.query.kategori.trim() : '';
    if (rawKategori && rawKategori.toLowerCase() !== 'semua') {
      const filtered = projectsData.filter(
        (item) => item.kategori.toLowerCase() === rawKategori.toLowerCase()
      );
      res.status(200).json(filtered);
      return;
    }
    res.status(200).json(projectsData);
  });

  // GET /api/projects/:id
  app.get('/api/projects/:id', (req: Request, res: Response) => {
    const id = parsePositiveId(String(req.params.id ?? ''));
    if (id === null) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        pesan: `Proyek dengan id "${String(req.params.id ?? '')}" tidak ditemukan.`,
      });
      return;
    }

    const project = projectsData.find((item) => item.id === id);
    if (!project) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        pesan: `Proyek dengan id ${id} tidak ditemukan.`,
      });
      return;
    }

    res.status(200).json(project);
  });

  // POST /api/projects
  app.post('/api/projects', (req: Request, res: Response) => {
    const result = validateProjectPayload(req.body);
    if (!result.valid || !result.data) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        pesan: 'Validasi proyek gagal. Lengkapi kolom wajib terlebih dahulu.',
        detail: result.errors,
      });
      return;
    }

    const created: Project = {
      id: nextProjectId++,
      ...result.data,
    };
    projectsData.push(created);

    res.status(201).json(created);
  });

  // PUT /api/projects/:id
  app.put('/api/projects/:id', (req: Request, res: Response) => {
    const id = parsePositiveId(String(req.params.id ?? ''));
    if (id === null) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        pesan: `Proyek dengan id "${String(req.params.id ?? '')}" tidak ditemukan.`,
      });
      return;
    }

    const index = projectsData.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        pesan: `Proyek dengan id ${id} tidak ditemukan.`,
      });
      return;
    }

    const result = validateProjectPayload(req.body);
    if (!result.valid || !result.data) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        pesan: 'Validasi pembaruan proyek gagal.',
        detail: result.errors,
      });
      return;
    }

    const existing = projectsData[index];
    const updated: Project = {
      id: existing.id,
      judul: result.data.judul,
      deskripsi: result.data.deskripsi,
      teknologi: result.data.teknologi,
      kategori: result.data.kategori || existing.kategori,
      tahun: result.data.tahun || existing.tahun,
      peran: result.data.peran || existing.peran,
      status: result.data.status || existing.status,
      gambarUrl: result.data.gambarUrl || existing.gambarUrl,
      tautan: result.data.tautan ?? existing.tautan,
    };
    projectsData[index] = updated;

    res.status(200).json(updated);
  });

  // DELETE /api/projects/:id
  app.delete('/api/projects/:id', (req: Request, res: Response) => {
    const id = parsePositiveId(String(req.params.id ?? ''));
    if (id === null) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        pesan: `Proyek dengan id "${String(req.params.id ?? '')}" tidak ditemukan.`,
      });
      return;
    }

    const index = projectsData.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        pesan: `Proyek dengan id ${id} tidak ditemukan.`,
      });
      return;
    }

    projectsData.splice(index, 1);
    res.status(204).send();
  });

  // POST /api/contact (public submission; messages are stored privately in memory)
  app.post('/api/contact', (req: Request, res: Response) => {
    const payload = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const nama = typeof payload.nama === 'string' ? payload.nama.trim() : '';
    const email = typeof payload.email === 'string' ? payload.email.trim() : '';
    const pesan = typeof payload.pesan === 'string' ? payload.pesan.trim() : '';

    const errors: Record<string, string> = {};
    if (!nama) {
      errors.nama = 'Nama wajib diisi.';
    } else if (nama.length > 100) {
      errors.nama = 'Nama maksimal 100 karakter.';
    }

    if (!email) {
      errors.email = 'Email wajib diisi.';
    } else if (!EMAIL_PATTERN.test(email) || email.length > 150) {
      errors.email = 'Format alamat email tidak valid.';
    }

    if (!pesan) {
      errors.pesan = 'Pesan wajib diisi.';
    } else if (pesan.length > 2000) {
      errors.pesan = 'Pesan maksimal 2000 karakter.';
    }

    if (Object.keys(errors).length > 0) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        pesan: 'Validasi formulir kontak gagal. Periksa kembali isian Anda.',
        detail: errors,
      });
      return;
    }

    const waktu = new Date().toISOString();
    const record: StoredContactMessage = {
      id: nextContactId++,
      nama,
      email,
      pesan,
      waktu,
    };
    contactMessages.push(record);

    const responseBody: ContactResponse = {
      id: record.id,
      nama: record.nama,
      status: 'Terkirim',
      pesanDiterima: 'Terima kasih, pesan Anda telah diterima oleh sistem.',
      waktu: record.waktu,
    };

    res.status(201).json(responseBody);
  });

  // Fallback 404 for unknown /api routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({
      status: 404,
      error: 'Not Found',
      pesan: 'Endpoint API tidak ditemukan.',
    });
  });

  // Mount Vite middleware in dev, or static dist in production
  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server portofolio berjalan pada http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
