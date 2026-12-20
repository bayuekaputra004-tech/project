import { useState } from 'react';
import { Check, Copy, Play } from 'lucide-react';
import { SPRING_BOOT_FILES } from '../data/springBootTemplates';

interface ApiLabSectionProps {
  onProjectsChanged: () => Promise<void>;
}

interface EndpointPreset {
  id: string;
  label: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  expectedStatus: string;
  httpieCommand: string;
  body?: string;
}

const ENDPOINT_PRESETS: EndpointPreset[] = [
  {
    id: 'get-profile',
    label: 'Profil',
    method: 'GET',
    path: '/api/profile',
    expectedStatus: '200',
    httpieCommand: 'http GET :8080/api/profile',
  },
  {
    id: 'get-skills',
    label: 'Daftar Keahlian',
    method: 'GET',
    path: '/api/skills',
    expectedStatus: '200',
    httpieCommand: 'http GET :8080/api/skills',
  },
  {
    id: 'get-projects',
    label: 'Semua Proyek',
    method: 'GET',
    path: '/api/projects',
    expectedStatus: '200',
    httpieCommand: 'http GET :8080/api/projects',
  },
  {
    id: 'get-project-1',
    label: 'Detail Proyek #1',
    method: 'GET',
    path: '/api/projects/1',
    expectedStatus: '200 / 404',
    httpieCommand: 'http GET :8080/api/projects/1',
  },
  {
    id: 'post-project',
    label: 'Tambah Proyek',
    method: 'POST',
    path: '/api/projects',
    expectedStatus: '201 / 400',
    httpieCommand:
      'http POST :8080/api/projects judul="Sistem Absensi" deskripsi="Absensi berbasis web" teknologi="Spring Boot"',
    body: JSON.stringify(
      {
        judul: 'Sistem Pencatatan Pupuk Harian',
        deskripsi: 'Endpoint uji coba untuk mencatat jadwal pemupukan blok kebun.',
        teknologi: 'Spring Boot, REST API, HTTPie',
        kategori: 'REST API',
        tahun: '2026',
      },
      null,
      2
    ),
  },
  {
    id: 'put-project-1',
    label: 'Ubah Proyek #1',
    method: 'PUT',
    path: '/api/projects/1',
    expectedStatus: '200 / 404',
    httpieCommand:
      'http PUT :8080/api/projects/1 judul="Judul Baru" deskripsi="Diperbarui" teknologi="Java"',
    body: JSON.stringify(
      {
        judul: 'Sistem Grading Tandan Buah Segar v2',
        deskripsi:
          'Aplikasi web pencatatan mutu dan sortasi TBS kelapa sawit dengan dukungan validasi fraksi otomatis.',
        teknologi: 'Java 21, Spring Boot, Thymeleaf, REST API',
        kategori: 'Agri-Tech',
        tahun: '2026',
      },
      null,
      2
    ),
  },
  {
    id: 'delete-project',
    label: 'Hapus Proyek #4',
    method: 'DELETE',
    path: '/api/projects/4',
    expectedStatus: '204 / 404',
    httpieCommand: 'http DELETE :8080/api/projects/4',
  },
  {
    id: 'post-contact',
    label: 'Kirim Kontak Valid',
    method: 'POST',
    path: '/api/contact',
    expectedStatus: '201 / 400',
    httpieCommand: 'http POST :8080/api/contact nama="Budi" email="budi@example.com" pesan="Halo"',
    body: JSON.stringify(
      {
        nama: 'Budi Santoso',
        email: 'budi@example.com',
        pesan: 'Halo Bayu, tertarik berdiskusi mengenai sistem web kebun.',
      },
      null,
      2
    ),
  },
  {
    id: 'get-404',
    label: 'Uji Gagal 404',
    method: 'GET',
    path: '/api/projects/999',
    expectedStatus: '404',
    httpieCommand: 'http GET :8080/api/projects/999',
  },
  {
    id: 'post-400',
    label: 'Uji Gagal 400',
    method: 'POST',
    path: '/api/contact',
    expectedStatus: '400',
    httpieCommand: 'http POST :8080/api/contact nama="" email="salah" pesan=""',
    body: JSON.stringify(
      {
        nama: '',
        email: 'salah',
        pesan: '',
      },
      null,
      2
    ),
  },
];

function getMethodTextClass(method: string): string {
  switch (method) {
    case 'GET':
      return 'text-[#8ce99a]';
    case 'POST':
      return 'text-[#7cc4fa]';
    case 'PUT':
      return 'text-[#f0d27a]';
    case 'DELETE':
      return 'text-red-300';
    default:
      return 'text-[#dce8e0]';
  }
}

export function ApiLabSection({ onProjectsChanged }: ApiLabSectionProps) {
  const [activeTab, setActiveTab] = useState<'tester' | 'springboot'>('tester');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('get-projects');
  const [requestBody, setRequestBody] = useState<string>('');
  const [isSending, setIsSending] = useState(false);
  const [responseState, setResponseState] = useState<{
    status: number;
    statusText: string;
    durationMs: number;
    contentType: string;
    bodyText: string;
  } | null>(null);

  const [selectedFileId, setSelectedFileId] = useState<string>(SPRING_BOOT_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string>('');

  const selectedPreset =
    ENDPOINT_PRESETS.find((item) => item.id === selectedPresetId) ?? ENDPOINT_PRESETS[0];
  const selectedFile =
    SPRING_BOOT_FILES.find((file) => file.id === selectedFileId) ?? SPRING_BOOT_FILES[0];

  const handleSelectPreset = (preset: EndpointPreset) => {
    setSelectedPresetId(preset.id);
    setRequestBody(preset.body ?? '');
    setResponseState(null);
  };

  const handleSendRequest = async () => {
    setIsSending(true);
    const start = performance.now();
    try {
      const options: RequestInit = {
        method: selectedPreset.method,
      };
      if (selectedPreset.method === 'POST' || selectedPreset.method === 'PUT') {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = requestBody || '{}';
      }

      const res = await fetch(selectedPreset.path, options);
      const durationMs = Math.round(performance.now() - start);
      const contentType = res.headers.get('content-type') ?? '-';

      let bodyText = '';
      if (res.status === 204) {
        bodyText = '(Tanpa isi respons — 204 No Content)';
      } else {
        const rawText = await res.text();
        try {
          bodyText = JSON.stringify(JSON.parse(rawText), null, 2);
        } catch {
          bodyText = rawText;
        }
      }

      setResponseState({
        status: res.status,
        statusText: res.statusText || (res.ok ? 'OK' : 'Error'),
        durationMs,
        contentType,
        bodyText,
      });

      if (selectedPreset.path.startsWith('/api/projects') && selectedPreset.method !== 'GET' && res.ok) {
        await onProjectsChanged();
      }
    } catch {
      setResponseState({
        status: 0,
        statusText: 'Network Error',
        durationMs: Math.round(performance.now() - start),
        contentType: '-',
        bodyText: 'Gagal menghubungi server API.',
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(''), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section id="uji-api" className="scroll-mt-20 border-y border-white/[0.08] bg-[#0e1612]/70 py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#d4af37]">RESTful API &amp; Pengujian HTTPie</p>
            <h2 className="mt-2 font-display-serif text-3xl font-semibold tracking-tight text-[#eef4f0] sm:text-4xl">
              Laboratorium Endpoint &amp; Kode Spring Boot
            </h2>
            <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[#a6b7ac]">
              Uji langsung seluruh endpoint wajib langsung dari halaman ini atau salin struktur kode Java 21 Spring Boot sesuai spesifikasi tugas.
            </p>
          </div>

          <div className="inline-flex self-start rounded-lg bg-[#121c17] p-1 md:self-auto" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tester'}
              onClick={() => setActiveTab('tester')}
              className={`h-9 rounded-md px-4 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'tester'
                  ? 'bg-[#1f3127] text-[#d4af37]'
                  : 'text-[#a6b7ac] hover:text-[#eef4f0]'
              }`}
            >
              Penguji API
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'springboot'}
              onClick={() => setActiveTab('springboot')}
              className={`h-9 rounded-md px-4 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'springboot'
                  ? 'bg-[#1f3127] text-[#d4af37]'
                  : 'text-[#a6b7ac] hover:text-[#eef4f0]'
              }`}
            >
              Kode Spring Boot
            </button>
          </div>
        </div>

        {activeTab === 'tester' ? (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Endpoint list */}
            <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#121c17] lg:col-span-5">
              <div className="border-b border-white/[0.08] px-4 py-3 text-xs font-medium text-[#a6b7ac]">
                Daftar Endpoint Wajib &amp; Uji Kasus Gagal
              </div>
              <div className="divide-y divide-white/[0.06]">
                {ENDPOINT_PRESETS.map((preset) => {
                  const isActive = preset.id === selectedPreset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                        isActive ? 'bg-[#1c2b22]' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`font-code w-14 shrink-0 text-[11px] font-semibold ${getMethodTextClass(preset.method)}`}
                          >
                            {preset.method}
                          </span>
                          <span className="font-code truncate text-xs text-[#eef4f0]">
                            {preset.path}
                          </span>
                        </div>
                        <p className="mt-1 pl-[4.125rem] text-xs text-[#a6b7ac]">{preset.label}</p>
                      </div>
                      <span className="font-code shrink-0 text-[11px] text-[#a6b7ac] tabular-nums">
                        {preset.expectedStatus}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Console */}
            <div className="flex flex-col rounded-xl border border-white/[0.08] bg-[#121c17] p-5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-code text-sm font-semibold ${getMethodTextClass(selectedPreset.method)}`}
                  >
                    {selectedPreset.method}
                  </span>
                  <span className="font-code truncate text-sm text-[#eef4f0]">
                    {selectedPreset.path}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isSending}
                  onClick={handleSendRequest}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-[#d4af37] px-4 text-xs font-semibold text-[#0b110e] whitespace-nowrap hover:bg-[#e5c455] disabled:opacity-60"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSending ? 'Mengirim...' : 'Kirim Permintaan'}
                </button>
              </div>

              {/* HTTPie command box */}
              <div className="mt-4">
                <div className="flex items-center justify-between gap-2 text-xs text-[#a6b7ac]">
                  <span>Perintah HTTPie (untuk server lokal :8080)</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedPreset.httpieCommand, selectedPreset.id)}
                    className="inline-flex items-center gap-1.5 text-[#d4af37] hover:underline"
                  >
                    {copiedId === selectedPreset.id ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Salin
                      </>
                    )}
                  </button>
                </div>
                <pre className="font-code mt-2 overflow-x-auto rounded-lg border border-white/[0.08] bg-[#0b110e] px-4 py-3 text-xs leading-relaxed text-[#dce8e0]">
                  <code>$ {selectedPreset.httpieCommand}</code>
                </pre>
              </div>

              {/* Editable Request Body for POST / PUT */}
              {(selectedPreset.method === 'POST' || selectedPreset.method === 'PUT') && (
                <div className="mt-4">
                  <label
                    htmlFor="api-json-body"
                    className="block text-xs text-[#a6b7ac]"
                  >
                    Body JSON Permintaan
                  </label>
                  <textarea
                    id="api-json-body"
                    rows={6}
                    value={requestBody}
                    onChange={(e) => setRequestBody(e.target.value)}
                    className="font-code mt-2 w-full rounded-lg border border-white/[0.12] bg-[#0b110e] p-3.5 text-xs leading-relaxed text-[#eef4f0] focus:border-[#d4af37] focus:outline-none"
                  />
                </div>
              )}

              {/* Response panel */}
              <div className="mt-5 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#a6b7ac]">
                  <span>Respons Server</span>
                  {responseState && (
                    <span className="font-code tabular-nums">
                      <span
                        className={
                          responseState.status >= 200 && responseState.status < 300
                            ? 'text-[#8ce99a]'
                            : 'text-red-300'
                        }
                      >
                        HTTP {responseState.status} {responseState.statusText}
                      </span>
                      <span className="mx-2 text-white/25" aria-hidden="true">·</span>
                      <span>{responseState.durationMs} ms</span>
                    </span>
                  )}
                </div>

                {responseState ? (
                  <pre className="font-code mt-2 max-h-72 overflow-auto rounded-lg border border-white/[0.08] bg-[#0b110e] p-4 text-xs leading-relaxed text-[#dce8e0]">
                    <code>{responseState.bodyText}</code>
                  </pre>
                ) : (
                  <div className="mt-2 flex h-40 items-center justify-center rounded-lg border border-white/[0.06] bg-[#0b110e]/70 px-4 text-center text-xs text-[#a6b7ac]">
                    Klik tombol Kirim Permintaan untuk melihat status HTTP dan respons JSON secara langsung.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#121c17] lg:col-span-4">
              <div className="border-b border-white/[0.08] px-4 py-3 text-xs font-medium text-[#a6b7ac]">
                Struktur Berkas Proyek Java 21 / Maven
              </div>
              <div className="divide-y divide-white/[0.06]">
                {SPRING_BOOT_FILES.map((file) => {
                  const isActive = file.id === selectedFile.id;
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => setSelectedFileId(file.id)}
                      className={`w-full px-4 py-3 text-left transition-colors ${
                        isActive ? 'bg-[#1c2b22] text-[#d4af37]' : 'text-[#dce8e0] hover:bg-white/[0.03]'
                      }`}
                    >
                      <span className="font-code block truncate text-xs font-medium">
                        {file.label}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-[#a6b7ac]">
                        {file.path}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col rounded-xl border border-white/[0.08] bg-[#121c17] lg:col-span-8">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
                <span className="font-code truncate text-xs text-[#dce8e0]">
                  {selectedFile.path}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(selectedFile.code, selectedFile.id)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/15 px-3 text-xs font-medium text-[#d4af37] hover:border-[#d4af37]/50"
                >
                  {copiedId === selectedFile.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Salin Kode
                    </>
                  )}
                </button>
              </div>
              <pre className="font-code max-h-[28rem] overflow-auto bg-[#0b110e] p-5 text-xs leading-relaxed text-[#dce8e0]">
                <code>{selectedFile.code}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
