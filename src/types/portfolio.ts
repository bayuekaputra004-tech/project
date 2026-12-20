export interface EducationItem {
  id: number;
  institusi: string;
  jenjang: string;
  periode: string;
  keterangan: string;
}

export interface SocialLink {
  label: string;
  url: string;
  handle: string;
}

export interface Profile {
  nama: string;
  nim: string;
  programStudi: string;
  institusi: string;
  semester: string;
  mataKuliah: string;
  lokasi: string;
  fotoUrl: string;
  email: string;
  githubUrl: string;
  deskripsiSingkat: string;
  taglineList: string[];
  pendidikan: EducationItem[];
  tautanSosial: SocialLink[];
}

export interface Skill {
  id: number;
  nama: string;
  kategori: string;
  tingkat: number;
  keterangan: string;
}

export type ProjectCategory = 'Agri-Tech' | 'Sistem Web' | 'REST API' | 'Usaha & UMKM';

export interface Project {
  id: number;
  judul: string;
  deskripsi: string;
  teknologi: string;
  kategori: ProjectCategory;
  tahun: string;
  peran: string;
  status: string;
  gambarUrl: string;
  tautan?: string;
}

export interface ProjectInput {
  judul: string;
  deskripsi: string;
  teknologi: string;
  kategori?: ProjectCategory;
  tahun?: string;
  peran?: string;
  status?: string;
  gambarUrl?: string;
  tautan?: string;
}

export interface ContactSubmission {
  nama: string;
  email: string;
  pesan: string;
}

export interface ContactResponse {
  id: number;
  nama: string;
  status: string;
  pesanDiterima: string;
  waktu: string;
}

export interface ApiErrorResponse {
  status: number;
  error: string;
  pesan: string;
  detail?: Record<string, string>;
}
