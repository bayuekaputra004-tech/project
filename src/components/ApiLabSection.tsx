import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  SPRING_BOOT_FILES,
  SPRING_BOOT_TREE,
  type SpringBootFile,
} from '../data/springBootTemplates';
import { PdfViewerModal, triggerPdfDownload } from './PdfViewerModal';
import { Reveal } from './Reveal';

interface ApiLabSectionProps {
  onProjectsChanged: () => Promise<void>;
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface EndpointPreset {
  id: string;
  group: 'Baca Data' | 'Ubah Data (CRUD)' | 'Kontak & Kasus Uji';
  label: string;
  method: HttpMethod;
  path: string;
  expectedCodes: number[];
  expectedLabel: string;
  body?: string;
}

interface ResponseState {
  status: number;
  statusText: string;
  durationMs: number;
  sizeBytes: number;
  contentType: string;
  headers: Array<[string, string]>;
  bodyText: string;
  expectedCodes: number[];
}

interface HistoryEntry {
  id: string;
  method: HttpMethod;
  path: string;
  status: number;
  durationMs: number;
  matched: boolean;
  response: ResponseState;
}

interface SuiteStepResult {
  id: string;
  label: string;
  method: HttpMethod;
  path: string;
  expectedLabel: string;
  status: number;
  durationMs: number;
  passed: boolean;
}

const DEFAULT_POST_PROJECT_BODY = JSON.stringify(
  {
    judul: 'Sistem Monitoring Panen Sawit (Uji API)',
    deskripsi: 'Proyek sementara untuk memverifikasi endpoint POST, PUT, dan DELETE.',
    teknologi: 'Java 21, Spring Boot, REST API, HTTPie',
    kategori: 'Agri-Tech',
    tahun: '2026',
  },
  null,
  2
);

const DEFAULT_PUT_PROJECT_BODY = JSON.stringify(
  {
    judul: 'SIGAP CWE — Sistem Pengelolaan & Pengambilan Seragam',
    deskripsi:
      'Sistem pengelolaan dan pengambilan seragam di Politeknik Kelapa Sawit Citra Widya Edukasi dengan pelacakan stok per ukuran.',
    teknologi: 'GitHub Repository, Spring Boot, REST API',
    kategori: 'Sistem Web',
    tahun: '2026',
  },
  null,
  2
);

const ENDPOINT_PRESETS: EndpointPreset[] = [
  {
    id: 'get-profile',
    group: 'Baca Data',
    label: 'Profil Bayu Eka Putra',
    method: 'GET',
    path: '/api/profile',
    expectedCodes: [200],
    expectedLabel: '200',
  },
  {
    id: 'get-skills',
    group: 'Baca Data',
    label: 'Daftar Keahlian',
    method: 'GET',
    path: '/api/skills',
    expectedCodes: [200],
    expectedLabel: '200',
  },
  {
    id: 'get-projects',
    group: 'Baca Data',
    label: 'Semua Proyek',
    method: 'GET',
    path: '/api/projects',
    expectedCodes: [200],
    expectedLabel: '200',
  },
  {
    id: 'get-projects-filter',
    group: 'Baca Data',
    label: 'Filter Kategori REST API',
    method: 'GET',
    path: '/api/projects?kategori=REST%20API',
    expectedCodes: [200],
    expectedLabel: '200',
  },
  {
    id: 'get-project-1',
    group: 'Baca Data',
    label: 'Detail Proyek #1 (SIGAP CWE)',
    method: 'GET',
    path: '/api/projects/1',
    expectedCodes: [200, 404],
    expectedLabel: '200 / 404',
  },
  {
    id: 'post-project',
    group: 'Ubah Data (CRUD)',
    label: 'Tambah Proyek Baru',
    method: 'POST',
    path: '/api/projects',
    expectedCodes: [201, 400],
    expectedLabel: '201 / 400',
    body: DEFAULT_POST_PROJECT_BODY,
  },
  {
    id: 'put-project',
    group: 'Ubah Data (CRUD)',
    label: 'Perbarui Proyek #1',
    method: 'PUT',
    path: '/api/projects/1',
    expectedCodes: [200, 404],
    expectedLabel: '200 / 404',
    body: DEFAULT_PUT_PROJECT_BODY,
  },
  {
    id: 'delete-project',
    group: 'Ubah Data (CRUD)',
    label: 'Hapus Proyek Uji',
    method: 'DELETE',
    path: '/api/projects/5',
    expectedCodes: [204, 404],
    expectedLabel: '204 / 404',
  },
  {
    id: 'post-contact',
    group: 'Kontak & Kasus Uji',
    label: 'Kirim Kontak Valid',
    method: 'POST',
    path: '/api/contact',
    expectedCodes: [201],
    expectedLabel: '201',
    body: JSON.stringify(
      {
        nama: 'Budi Santoso',
        email: 'budi@example.com',
        pesan: 'Halo Bayu, tertarik berdiskusi mengenai sistem web dan kerja sama usaha.',
      },
      null,
      2
    ),
  },
  {
    id: 'get-404',
    group: 'Kontak & Kasus Uji',
    label: 'Uji Proyek Tidak Ada',
    method: 'GET',
    path: '/api/projects/999',
    expectedCodes: [404],
    expectedLabel: '404',
  },
  {
    id: 'post-project-400',
    group: 'Kontak & Kasus Uji',
    label: 'Uji Proyek Kosong',
    method: 'POST',
    path: '/api/projects',
    expectedCodes: [400],
    expectedLabel: '400',
    body: JSON.stringify(
      {
        judul: '',
        deskripsi: '',
        teknologi: '',
      },
      null,
      2
    ),
  },
  {
    id: 'post-contact-400',
    group: 'Kontak & Kasus Uji',
    label: 'Uji Kontak Tidak Valid',
    method: 'POST',
    path: '/api/contact',
    expectedCodes: [400],
    expectedLabel: '400',
    body: JSON.stringify(
      {
        nama: '',
        email: 'bukan-email',
        pesan: '',
      },
      null,
      2
    ),
  },
];

const FILE_GROUPS: SpringBootFile['group'][] = [
  'Konfigurasi',
  'Model & Validasi',
  'Service',
  'Controller',
  'View & Panduan',
];

function getMethodTextClass(method: HttpMethod): string {
  switch (method) {
    case 'GET':
      return 'text-[#8ce99a]';
    case 'POST':
      return 'text-[#7cc4fa]';
    case 'PUT':
      return 'text-[#f0d27a]';
    case 'DELETE':
      return 'text-red-300';
  }
}

function buildCliCommand(
  cliType: 'httpie' | 'curl',
  target: 'local8080' | 'live',
  method: HttpMethod,
  path: string,
  body: string
): string {
  const safePath = path.startsWith('/') ? path : `/${path}`;
  const hasBody = method === 'POST' || method === 'PUT';
  let parsedPairs: Array<[string, unknown]> | null = null;
  let compactJson = '';

  if (hasBody && body.trim()) {
    try {
      const parsed = JSON.parse(body);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        parsedPairs = Object.entries(parsed as Record<string, unknown>);
      }
      compactJson = JSON.stringify(parsed);
    } catch {
      compactJson = body.replace(/\s+/g, ' ').trim();
    }
  }

  if (cliType === 'httpie') {
    const base =
      target === 'local8080'
        ? ':8080'
        : typeof window !== 'undefined'
          ? window.location.origin
          : 'http://localhost:3000';
    const urlToken = safePath.includes('?') ? `"${base}${safePath}"` : `${base}${safePath}`;

    if (!hasBody) {
      return `http ${method} ${urlToken}`;
    }
    if (parsedPairs && parsedPairs.length > 0 && parsedPairs.length <= 5) {
      const args = parsedPairs
        .map(([key, val]) => `${key}=${JSON.stringify(String(val ?? ''))}`)
        .join(' ');
      return `http ${method} ${urlToken} ${args}`;
    }
    return `echo '${compactJson.replace(/'/g, "'\\''")}' | http ${method} ${urlToken}`;
  }

  const origin =
    target === 'local8080'
      ? 'http://localhost:8080'
      : typeof window !== 'undefined'
        ? window.location.origin
        : 'http://localhost:3000';
  const fullUrl = `${origin}${safePath}`;
  if (!hasBody) {
    return method === 'GET'
      ? `curl -i "${fullUrl}"`
      : `curl -i -X ${method} "${fullUrl}"`;
  }
  return `curl -i -X ${method} "${fullUrl}" -H "Content-Type: application/json" -d '${compactJson.replace(/'/g, "'\\''")}'`;
}

export function ApiLabSection({ onProjectsChanged }: ApiLabSectionProps) {
  const [activeTab, setActiveTab] = useState<'tester' | 'springboot'>('tester');

  // Tester state
  const [selectedPresetId, setSelectedPresetId] = useState<string>('get-projects');
  const [requestPath, setRequestPath] = useState<string>('/api/projects');
  const [requestBody, setRequestBody] = useState<string>('');
  const [cliType, setCliType] = useState<'httpie' | 'curl'>('httpie');
  const [cliTarget, setCliTarget] = useState<'local8080' | 'live'>('local8080');
  const [responseTab, setResponseTab] = useState<'body' | 'headers'>('body');
  const [isSending, setIsSending] = useState(false);
  const [responseState, setResponseState] = useState<ResponseState | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [lastCreatedId, setLastCreatedId] = useState<number | null>(null);

  // Suite runner state
  const [isRunningSuite, setIsRunningSuite] = useState(false);
  const [suiteResults, setSuiteResults] = useState<SuiteStepResult[] | null>(null);

  // Spring Boot browser state
  const [selectedFileId, setSelectedFileId] = useState<string>(SPRING_BOOT_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string>('');
  const [pdfOpen, setPdfOpen] = useState(false);
  const [pdfDownloading, setPdfDownloading] = useState(false);

  const handleDownloadPdf = async () => {
    setPdfDownloading(true);
    try {
      await triggerPdfDownload();
    } finally {
      setPdfDownloading(false);
    }
  };

  const selectedPreset =
    ENDPOINT_PRESETS.find((item) => item.id === selectedPresetId) ?? ENDPOINT_PRESETS[0];
  const selectedFile =
    SPRING_BOOT_FILES.find((file) => file.id === selectedFileId) ?? SPRING_BOOT_FILES[0];

  const isBodyEditable = selectedPreset.method === 'POST' || selectedPreset.method === 'PUT';

  const jsonValidationError = useMemo(() => {
    if (!isBodyEditable || !requestBody.trim()) return '';
    try {
      JSON.parse(requestBody);
      return '';
    } catch {
      return 'Format JSON belum valid — tetap dapat dikirim untuk menguji respons 400 Bad Request.';
    }
  }, [isBodyEditable, requestBody]);

  const cliCommand = useMemo(
    () => buildCliCommand(cliType, cliTarget, selectedPreset.method, requestPath, requestBody),
    [cliType, cliTarget, selectedPreset.method, requestPath, requestBody]
  );

  const fileLines = useMemo(() => selectedFile.code.split('\n'), [selectedFile.code]);

  const handleSelectPreset = (preset: EndpointPreset) => {
    setSelectedPresetId(preset.id);
    if (preset.id === 'delete-project' && lastCreatedId !== null) {
      setRequestPath(`/api/projects/${lastCreatedId}`);
    } else {
      setRequestPath(preset.path);
    }
    setRequestBody(preset.body ?? '');
    setResponseTab('body');
    setResponseState(null);
  };

  const handleFormatJson = () => {
    try {
      const formatted = JSON.stringify(JSON.parse(requestBody || '{}'), null, 2);
      setRequestBody(formatted);
    } catch {
      // Biarkan apa adanya jika memang sedang menguji JSON rusak
    }
  };

  const handleSendRequest = async () => {
    const safePath = requestPath.startsWith('/') ? requestPath : `/${requestPath}`;
    if (!safePath.startsWith('/api')) {
      setResponseState({
        status: 400,
        statusText: 'Bad Request',
        durationMs: 0,
        sizeBytes: 0,
        contentType: 'text/plain',
        headers: [],
        bodyText: 'Hanya jalur endpoint /api/... yang dapat diuji dari konsol ini.',
        expectedCodes: selectedPreset.expectedCodes,
      });
      return;
    }

    setIsSending(true);
    const start = performance.now();
    try {
      const options: RequestInit = {
        method: selectedPreset.method,
      };
      if (isBodyEditable) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = requestBody;
      }

      const res = await fetch(safePath, options);
      const durationMs = Math.round(performance.now() - start);
      const contentType = res.headers.get('content-type') ?? '-';
      const headerPairs: Array<[string, string]> = [];
      res.headers.forEach((value, key) => headerPairs.push([key, value]));

      let bodyText = '';
      let sizeBytes = 0;
      if (res.status === 204) {
        bodyText = '(Tanpa isi respons — 204 No Content)';
      } else {
        const rawText = await res.text();
        sizeBytes = new TextEncoder().encode(rawText).length;
        try {
          const parsed = JSON.parse(rawText);
          bodyText = JSON.stringify(parsed, null, 2);
          if (
            selectedPreset.method === 'POST' &&
            safePath === '/api/projects' &&
            res.status === 201 &&
            parsed &&
            typeof parsed === 'object' &&
            typeof (parsed as { id?: unknown }).id === 'number'
          ) {
            setLastCreatedId((parsed as { id: number }).id);
          }
        } catch {
          bodyText = rawText;
        }
      }

      const nextResponse: ResponseState = {
        status: res.status,
        statusText: res.statusText || (res.ok ? 'OK' : 'Error'),
        durationMs,
        sizeBytes,
        contentType,
        headers: headerPairs,
        bodyText,
        expectedCodes: selectedPreset.expectedCodes,
      };

      setResponseState(nextResponse);
      setHistory((prev) =>
        [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            method: selectedPreset.method,
            path: safePath,
            status: res.status,
            durationMs,
            matched: selectedPreset.expectedCodes.includes(res.status),
            response: nextResponse,
          },
          ...prev,
        ].slice(0, 5)
      );

      if (safePath.startsWith('/api/projects') && selectedPreset.method !== 'GET' && res.ok) {
        await onProjectsChanged();
      }
    } catch {
      setResponseState({
        status: 0,
        statusText: 'Network Error',
        durationMs: Math.round(performance.now() - start),
        sizeBytes: 0,
        contentType: '-',
        headers: [],
        bodyText: 'Gagal menghubungi server API.',
        expectedCodes: selectedPreset.expectedCodes,
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleRunSuite = async () => {
    setIsRunningSuite(true);
    setSuiteResults([]);
    const results: SuiteStepResult[] = [];
    let createdTestId: number | null = null;

    const runStep = async (
      id: string,
      label: string,
      method: HttpMethod,
      path: string,
      expected: number[],
      body?: Record<string, unknown>
    ) => {
      const started = performance.now();
      let status = 0;
      let parsed: Record<string, unknown> | null = null;
      try {
        const init: RequestInit = { method };
        if (body !== undefined) {
          init.headers = { 'Content-Type': 'application/json' };
          init.body = JSON.stringify(body);
        }
        const res = await fetch(path, init);
        status = res.status;
        if (status !== 204) {
          try {
            parsed = (await res.json()) as Record<string, unknown>;
          } catch {
            parsed = null;
          }
        }
      } catch {
        status = 0;
      }

      const item: SuiteStepResult = {
        id,
        label,
        method,
        path,
        expectedLabel: expected.join('/'),
        status,
        durationMs: Math.round(performance.now() - started),
        passed: expected.includes(status),
      };
      results.push(item);
      setSuiteResults([...results]);
      return { status, parsed };
    };

    try {
      await runStep('s1', 'Profil', 'GET', '/api/profile', [200]);
      await runStep('s2', 'Keahlian', 'GET', '/api/skills', [200]);
      await runStep('s3', 'Semua proyek', 'GET', '/api/projects', [200]);
      await runStep('s4', 'Filter kategori', 'GET', '/api/projects?kategori=REST%20API', [200]);
      await runStep('s5', 'Detail proyek #1', 'GET', '/api/projects/1', [200]);
      await runStep('s6', 'Uji 404 proyek', 'GET', '/api/projects/999', [404]);
      await runStep('s7', 'Validasi proyek kosong', 'POST', '/api/projects', [400], {
        judul: '',
        deskripsi: '',
        teknologi: '',
      });

      const created = await runStep('s8', 'Tambah proyek uji', 'POST', '/api/projects', [201], {
        judul: 'Proyek Uji Otomatis HTTPie',
        deskripsi: 'Dibuat dan langsung dihapus kembali oleh pengujian otomatis.',
        teknologi: 'Spring Boot, REST API',
        kategori: 'REST API',
        tahun: '2026',
      });

      if (created.parsed && typeof created.parsed.id === 'number') {
        createdTestId = created.parsed.id;
        await runStep(
          's9',
          'Perbarui proyek uji',
          'PUT',
          `/api/projects/${createdTestId}`,
          [200],
          {
            judul: 'Proyek Uji Otomatis v2',
            deskripsi: 'Diperbarui oleh pengujian otomatis.',
            teknologi: 'Java 21, Spring Boot',
            kategori: 'REST API',
            tahun: '2026',
          }
        );
        await runStep('s10', 'Hapus proyek uji', 'DELETE', `/api/projects/${createdTestId}`, [204]);
      }

      await runStep('s11', 'Validasi kontak gagal', 'POST', '/api/contact', [400], {
        nama: '',
        email: 'salah',
        pesan: '',
      });
    } finally {
      setIsRunningSuite(false);
    }
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(''), 2000);
    } catch {
      // Abaikan jika izin clipboard diblokir browser
    }
  };

  const handleDownloadFile = (file: SpringBootFile) => {
    const blob = new Blob([file.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyAllBundle = async () => {
    const combined = [
      '# Struktur Proyek Bayu Eka Putra — Java 21 Spring Boot',
      '',
      SPRING_BOOT_TREE,
      '',
      ...SPRING_BOOT_FILES.map(
        (file) => `=== ${file.path} ===\n\n${file.code}\n`
      ),
    ].join('\n');
    await handleCopy(combined, 'all-files');
  };

  const suitePassedCount = suiteResults ? suiteResults.filter((r) => r.passed).length : 0;

  return (
    <section
      id="uji-api"
      className="scroll-mt-20 border-y border-white/[0.08] bg-[#0e1612]/70 py-14 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal variant="up">
            <div>
              <p className="text-xs font-medium text-[#d4af37]">
                RESTful API &amp; Pengujian HTTPie
              </p>
              <h2 className="mt-2 font-display-serif text-3xl font-semibold tracking-tight text-[#eef4f0] sm:text-4xl">
                Laboratorium Endpoint &amp; Kode Spring Boot
              </h2>
              <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-[#a6b7ac]">
                Uji langsung seluruh endpoint wajib langsung dari halaman ini, jalankan verifikasi otomatis non-destruktif, atau salin struktur proyek Java 21 Spring Boot sesuai spesifikasi tugas.
              </p>
            </div>
          </Reveal>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setPdfOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/[0.14] bg-[#121c17] px-3.5 text-xs font-semibold text-[#eef4f0] whitespace-nowrap transition-colors hover:border-[#d4af37]/50 hover:text-[#e6c864]"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Buka PDF
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={pdfDownloading}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#d4af37]/40 bg-[#d4af37]/10 px-3.5 text-xs font-semibold text-[#e6c864] whitespace-nowrap transition-colors hover:border-[#d4af37]/70 hover:bg-[#d4af37]/20 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {pdfDownloading ? 'Mengunduh...' : 'Unduh PDF'}
            </button>

            <div
              className="inline-flex rounded-lg bg-[#121c17] p-1"
              role="tablist"
              aria-label="Mode laboratorium API"
            >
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
                Kode Spring Boot ({SPRING_BOOT_FILES.length})
              </button>
            </div>
          </div>
        </div>

        {activeTab === 'tester' ? (
          <div key="tester" className="panel-enter mt-8 space-y-6">
            {/* Bar Verifikasi Otomatis */}
            <div className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-[#121c17] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#eef4f0]">
                  Verifikasi Cepat Seluruh Endpoint Wajib
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#a6b7ac]">
                  Menguji kode status 200, 201, 204, 400, dan 404 secara berurutan. Proyek uji sementara otomatis dihapus kembali setelah verifikasi selesai.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                {suiteResults && suiteResults.length > 0 && (
                  <span className="font-code text-xs text-[#8ce99a] tabular-nums">
                    {suitePassedCount}/{suiteResults.length} sesuai
                  </span>
                )}
                <button
                  type="button"
                  disabled={isRunningSuite}
                  onClick={handleRunSuite}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-[#d4af37]/50 bg-[#1a2820] px-4 text-xs font-semibold text-[#d4af37] whitespace-nowrap transition-colors hover:bg-[#22342a] disabled:opacity-60"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {isRunningSuite ? 'Menguji...' : 'Jalankan Semua Uji'}
                </button>
              </div>
            </div>

            {/* Ringkasan Hasil Uji Otomatis */}
            {suiteResults && suiteResults.length > 0 && (
              <div className="panel-enter overflow-hidden rounded-xl border border-white/[0.08] bg-[#121c17]">
                <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5 text-xs text-[#a6b7ac]">
                  <span>Hasil Uji Otomatis</span>
                  <button
                    type="button"
                    onClick={() => setSuiteResults(null)}
                    className="text-[#dce8e0] hover:text-[#d4af37]"
                  >
                    Tutup
                  </button>
                </div>
                <div className="grid grid-cols-1 divide-y divide-white/[0.06] sm:grid-cols-2 sm:divide-y-0">
                  {suiteResults.map((step) => (
                    <div
                      key={step.id}
                      className="flex items-center justify-between gap-3 border-white/[0.06] px-4 py-2.5 text-xs sm:border-b"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {step.passed ? (
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-[#8ce99a]"
                            aria-hidden="true"
                          />
                        ) : (
                          <XCircle
                            className="h-3.5 w-3.5 shrink-0 text-red-300"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`font-code w-12 shrink-0 text-[11px] font-semibold ${getMethodTextClass(step.method)}`}
                        >
                          {step.method}
                        </span>
                        <span className="truncate text-[#dce8e0]">{step.label}</span>
                      </div>
                      <span className="font-code shrink-0 text-[11px] text-[#a6b7ac] tabular-nums">
                        <span className={step.passed ? 'text-[#8ce99a]' : 'text-red-300'}>
                          {step.status}
                        </span>
                        /{step.expectedLabel}
                        <span className="mx-1.5 text-white/20">·</span>
                        {step.durationMs}ms
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Panel Utama Penguji */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Daftar Endpoint Terkelompok */}
              <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#121c17] lg:col-span-5">
                <div className="border-b border-white/[0.08] px-4 py-3 text-xs font-medium text-[#a6b7ac]">
                  Daftar Endpoint Wajib &amp; Kasus Uji
                </div>
                <div className="divide-y divide-white/[0.08]">
                  {(['Baca Data', 'Ubah Data (CRUD)', 'Kontak & Kasus Uji'] as const).map(
                    (groupName) => (
                      <div key={groupName}>
                        <div className="bg-[#0e1612] px-4 py-2 text-[11px] font-medium text-[#d4af37]">
                          {groupName}
                        </div>
                        <div className="divide-y divide-white/[0.05]">
                          {ENDPOINT_PRESETS.filter((p) => p.group === groupName).map((preset) => {
                            const isActive = preset.id === selectedPreset.id;
                            const displayPath =
                              preset.id === 'delete-project' && lastCreatedId !== null
                                ? `/api/projects/${lastCreatedId}`
                                : preset.path;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => handleSelectPreset(preset)}
                                className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                                  isActive ? 'bg-[#1c2b22]' : 'hover:bg-white/[0.03]'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2.5">
                                    <span
                                      className={`font-code w-13 shrink-0 text-[11px] font-semibold ${getMethodTextClass(preset.method)}`}
                                    >
                                      {preset.method}
                                    </span>
                                    <span className="font-code truncate text-xs text-[#eef4f0]">
                                      {displayPath}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 pl-[3.875rem] text-xs text-[#a6b7ac]">
                                    {preset.label}
                                  </p>
                                </div>
                                <span className="font-code shrink-0 text-[11px] text-[#a6b7ac] tabular-nums">
                                  {preset.expectedLabel}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Konsol Permintaan & Respons */}
              <div className="flex flex-col rounded-xl border border-white/[0.08] bg-[#121c17] p-5 lg:col-span-7">
                {/* Bar Metode + Path Editable + Kirim */}
                <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-white/[0.12] bg-[#0b110e] px-3 py-2 focus-within:border-[#d4af37]">
                    <span
                      className={`font-code shrink-0 text-xs font-semibold ${getMethodTextClass(selectedPreset.method)}`}
                    >
                      {selectedPreset.method}
                    </span>
                    <input
                      type="text"
                      aria-label="Jalur endpoint API"
                      value={requestPath}
                      onChange={(e) => setRequestPath(e.target.value)}
                      className="font-code min-w-0 flex-1 bg-transparent text-xs text-[#eef4f0] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={isSending}
                    onClick={handleSendRequest}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#d4af37] px-4 text-xs font-semibold text-[#0b110e] whitespace-nowrap hover:bg-[#e5c455] disabled:opacity-60"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    {isSending ? 'Mengirim...' : 'Kirim Permintaan'}
                  </button>
                </div>

                {/* Perintah HTTPie / cURL */}
                <div className="mt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#a6b7ac]">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex rounded-md bg-[#0b110e] p-0.5">
                        <button
                          type="button"
                          onClick={() => setCliType('httpie')}
                          className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            cliType === 'httpie'
                              ? 'bg-[#1f3127] text-[#d4af37]'
                              : 'text-[#a6b7ac] hover:text-[#eef4f0]'
                          }`}
                        >
                          HTTPie
                        </button>
                        <button
                          type="button"
                          onClick={() => setCliType('curl')}
                          className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            cliType === 'curl'
                              ? 'bg-[#1f3127] text-[#d4af37]'
                              : 'text-[#a6b7ac] hover:text-[#eef4f0]'
                          }`}
                        >
                          cURL
                        </button>
                      </div>

                      <div className="inline-flex items-center gap-2 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setCliTarget('local8080')}
                          className={
                            cliTarget === 'local8080'
                              ? 'text-[#eef4f0] underline underline-offset-4 decoration-[#d4af37]'
                              : 'text-[#a6b7ac] hover:text-[#eef4f0]'
                          }
                        >
                          Spring Boot :8080
                        </button>
                        <span className="text-white/20" aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => setCliTarget('live')}
                          className={
                            cliTarget === 'live'
                              ? 'text-[#eef4f0] underline underline-offset-4 decoration-[#d4af37]'
                              : 'text-[#a6b7ac] hover:text-[#eef4f0]'
                          }
                        >
                          Server Aktif
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(cliCommand, 'cli-cmd')}
                      className="inline-flex items-center gap-1.5 text-[#d4af37] hover:underline"
                    >
                      {copiedId === 'cli-cmd' ? (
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
                    <code>$ {cliCommand}</code>
                  </pre>
                </div>

                {/* Editor Body JSON untuk POST / PUT */}
                {isBodyEditable && (
                  <div className="mt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#a6b7ac]">
                      <label htmlFor="api-json-body">Body JSON Permintaan</label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={handleFormatJson}
                          className="text-[#dce8e0] hover:text-[#d4af37]"
                        >
                          Rapikan JSON
                        </button>
                        <button
                          type="button"
                          onClick={() => setRequestBody(selectedPreset.body ?? '')}
                          className="inline-flex items-center gap-1 text-[#dce8e0] hover:text-[#d4af37]"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          Reset
                        </button>
                      </div>
                    </div>
                    <textarea
                      id="api-json-body"
                      rows={6}
                      value={requestBody}
                      onChange={(e) => setRequestBody(e.target.value)}
                      spellCheck={false}
                      className="font-code mt-2 w-full rounded-lg border border-white/[0.12] bg-[#0b110e] p-3.5 text-xs leading-relaxed text-[#eef4f0] focus:border-[#d4af37] focus:outline-none"
                    />
                    {jsonValidationError && (
                      <p className="mt-1.5 text-[11px] text-[#f0d27a]">{jsonValidationError}</p>
                    )}
                  </div>
                )}

                {/* Panel Respons Server */}
                <div className="mt-5 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#a6b7ac]">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setResponseTab('body')}
                        className={
                          responseTab === 'body'
                            ? 'font-medium text-[#eef4f0] underline underline-offset-4 decoration-[#d4af37]'
                            : 'hover:text-[#eef4f0]'
                        }
                      >
                        Respons JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => setResponseTab('headers')}
                        className={
                          responseTab === 'headers'
                            ? 'font-medium text-[#eef4f0] underline underline-offset-4 decoration-[#d4af37]'
                            : 'hover:text-[#eef4f0]'
                        }
                      >
                        Header HTTP
                      </button>
                    </div>

                    {responseState && (
                      <div className="flex flex-wrap items-center gap-2 font-code text-[11px] tabular-nums">
                        <span
                          className={
                            responseState.status >= 200 && responseState.status < 300
                              ? 'text-[#8ce99a]'
                              : 'text-red-300'
                          }
                        >
                          HTTP {responseState.status} {responseState.statusText}
                        </span>
                        <span className="text-white/20" aria-hidden="true">·</span>
                        <span>{responseState.durationMs} ms</span>
                        {responseState.sizeBytes > 0 && (
                          <>
                            <span className="text-white/20" aria-hidden="true">·</span>
                            <span>{responseState.sizeBytes} B</span>
                          </>
                        )}
                        <span className="text-white/20" aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(responseState.bodyText, 'resp-body')}
                          className="font-sans text-[#d4af37] hover:underline"
                        >
                          {copiedId === 'resp-body' ? 'Tersalin' : 'Salin JSON'}
                        </button>
                      </div>
                    )}
                  </div>

                  {responseState ? (
                    responseTab === 'body' ? (
                      <pre className="font-code mt-2 max-h-72 overflow-auto rounded-lg border border-white/[0.08] bg-[#0b110e] p-4 text-xs leading-relaxed text-[#dce8e0]">
                        <code>{responseState.bodyText}</code>
                      </pre>
                    ) : (
                      <div className="mt-2 max-h-72 overflow-auto rounded-lg border border-white/[0.08] bg-[#0b110e] p-4">
                        <dl className="divide-y divide-white/[0.06] text-xs">
                          {responseState.headers.map(([key, value]) => (
                            <div key={key} className="grid grid-cols-1 gap-1 py-1.5 sm:grid-cols-3 sm:gap-3">
                              <dt className="font-code font-medium text-[#d4af37]">{key}</dt>
                              <dd className="font-code break-all text-[#dce8e0] sm:col-span-2">
                                {value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )
                  ) : (
                    <div className="mt-2 flex h-40 items-center justify-center rounded-lg border border-white/[0.06] bg-[#0b110e]/70 px-4 text-center text-xs text-[#a6b7ac]">
                      Klik tombol Kirim Permintaan untuk melihat status HTTP, header, dan respons JSON secara langsung.
                    </div>
                  )}
                </div>

                {/* Riwayat Pengujian Terakhir */}
                {history.length > 0 && (
                  <div className="mt-5 border-t border-white/[0.08] pt-4">
                    <div className="flex items-center justify-between text-[11px] text-[#a6b7ac]">
                      <span>Riwayat Permintaan Terakhir</span>
                      <button
                        type="button"
                        onClick={() => setHistory([])}
                        className="hover:text-[#d4af37]"
                      >
                        Bersihkan
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {history.map((entry) => (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => {
                            setRequestPath(entry.path);
                            setResponseState(entry.response);
                            setResponseTab('body');
                          }}
                          className="inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-[#0b110e] px-2.5 py-1.5 text-[11px] hover:border-[#d4af37]/40"
                        >
                          <span className={`font-code font-semibold ${getMethodTextClass(entry.method)}`}>
                            {entry.method}
                          </span>
                          <span className="font-code max-w-[140px] truncate text-[#dce8e0]">
                            {entry.path}
                          </span>
                          <span
                            className={`font-code tabular-nums ${
                              entry.status >= 200 && entry.status < 300
                                ? 'text-[#8ce99a]'
                                : 'text-red-300'
                            }`}
                          >
                            {entry.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div key="springboot" className="panel-enter mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Sidebar Struktur Berkas */}
            <div className="flex flex-col gap-4 lg:col-span-4">
              <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#121c17]">
                <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-3 text-xs font-medium text-[#a6b7ac]">
                  <span>Struktur Proyek Java 21</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(SPRING_BOOT_TREE, 'tree')}
                    className="inline-flex items-center gap-1 text-[11px] text-[#d4af37] hover:underline"
                  >
                    {copiedId === 'tree' ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        Salin
                      </>
                    )}
                  </button>
                </div>
                <pre className="font-code overflow-x-auto bg-[#0b110e] px-4 py-3 text-[11px] leading-relaxed text-[#a6b7ac]">
                  <code>{SPRING_BOOT_TREE}</code>
                </pre>
              </div>

              <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#121c17]">
                <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-3 text-xs font-medium text-[#a6b7ac]">
                  <span>Daftar Berkas ({SPRING_BOOT_FILES.length})</span>
                  <button
                    type="button"
                    onClick={handleCopyAllBundle}
                    className="text-[11px] text-[#d4af37] hover:underline"
                  >
                    {copiedId === 'all-files' ? 'Semua Tersalin' : 'Salin Semua'}
                  </button>
                </div>
                <div className="divide-y divide-white/[0.08]">
                  {FILE_GROUPS.map((group) => (
                    <div key={group}>
                      <div className="bg-[#0e1612] px-4 py-1.5 text-[11px] font-medium text-[#d4af37]">
                        {group}
                      </div>
                      <div className="divide-y divide-white/[0.05]">
                        {SPRING_BOOT_FILES.filter((file) => file.group === group).map((file) => {
                          const isActive = file.id === selectedFile.id;
                          const lineCount = file.code.split('\n').length;
                          return (
                            <button
                              key={file.id}
                              type="button"
                              onClick={() => setSelectedFileId(file.id)}
                              className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left transition-colors ${
                                isActive
                                  ? 'bg-[#1c2b22] text-[#eef4f0]'
                                  : 'text-[#dce8e0] hover:bg-white/[0.03]'
                              }`}
                            >
                              <div className="min-w-0">
                                <span
                                  className={`font-code block truncate text-xs font-medium ${
                                    isActive ? 'text-[#d4af37]' : ''
                                  }`}
                                >
                                  {file.label}
                                </span>
                              </div>
                              <span className="font-code shrink-0 text-[11px] text-[#a6b7ac] tabular-nums">
                                {lineCount} baris
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Penampil Kode */}
            <div className="flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#121c17] lg:col-span-8">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
                <div className="min-w-0">
                  <span className="font-code block truncate text-xs font-medium text-[#eef4f0]">
                    {selectedFile.path}
                  </span>
                  <p className="mt-1 text-xs text-[#a6b7ac]">{selectedFile.summary}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadFile(selectedFile)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/15 px-3 text-xs font-medium text-[#dce8e0] hover:border-[#d4af37]/50 hover:text-[#eef4f0]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                    Unduh
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedFile.code, selectedFile.id)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#d4af37] px-3 text-xs font-semibold text-[#0b110e] hover:bg-[#e5c455]"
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
              </div>

              <div className="max-h-[34rem] flex-1 overflow-auto bg-[#0b110e] p-4">
                <table className="w-full border-collapse font-code text-xs leading-relaxed">
                  <tbody>
                    {fileLines.map((line, index) => (
                      <tr key={index} className="hover:bg-white/[0.03]">
                        <td className="w-10 select-none pr-4 text-right align-top text-[#5d7367] tabular-nums">
                          {index + 1}
                        </td>
                        <td className="whitespace-pre text-[#dce8e0]">{line || ' '}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      <PdfViewerModal open={pdfOpen} onClose={() => setPdfOpen(false)} />
    </section>
  );
}
