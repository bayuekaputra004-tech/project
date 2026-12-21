import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

export const PDF_FILENAME = '202515015_BayuEkaPutra_PortofolioSpringBoot.pdf';
export const PDF_URL = `/${PDF_FILENAME}`;
export const PDF_DOWNLOAD_URL = `/${PDF_FILENAME}?download=1`;
const TOTAL_PAGES = 12;

export async function triggerPdfDownload(): Promise<void> {
  try {
    const res = await fetch(PDF_DOWNLOAD_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = PDF_FILENAME;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch {
    const fallback = document.createElement('a');
    fallback.href = PDF_DOWNLOAD_URL;
    fallback.download = PDF_FILENAME;
    document.body.appendChild(fallback);
    fallback.click();
    fallback.remove();
  }
}

interface PdfViewerModalProps {
  open: boolean;
  onClose: () => void;
}

const PAGE_NUMBERS = Array.from({ length: TOTAL_PAGES }, (_, idx) => idx + 1);

function pageImageSrc(pageNum: number): string {
  return `/assets/pdf-preview/page-${String(pageNum).padStart(2, '0')}.jpg`;
}

export function PdfViewerModal({ open, onClose }: PdfViewerModalProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (!open) return;
    setCurrentPage(1);
    setZoomed(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        setCurrentPage((prev) => {
          const next = Math.min(TOTAL_PAGES, prev + 1);
          pageRefs.current[next - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return next;
        });
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        setCurrentPage((prev) => {
          const next = Math.max(1, prev - 1);
          pageRefs.current[next - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return next;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !scrollRef.current) return;
    const container = scrollRef.current;

    const handleScroll = () => {
      const containerRect = container.getBoundingClientRect();
      const targetY = containerRect.top + containerRect.height * 0.28;
      let bestPage = 1;
      let bestDist = Number.POSITIVE_INFINITY;

      pageRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.top - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestPage = idx + 1;
        }
      });
      setCurrentPage(bestPage);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [open]);

  if (!open) return null;

  const jumpToPage = (pageNum: number) => {
    const clamped = Math.max(1, Math.min(TOTAL_PAGES, pageNum));
    setCurrentPage(clamped);
    pageRefs.current[clamped - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await triggerPdfDownload();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="backdrop-enter fixed inset-0 z-50 flex flex-col bg-[#060a08]/90 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau Laporan PDF"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {/* Top Toolbar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] bg-[#0e1612] px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h3 className="truncate font-display-serif text-base font-semibold text-[#eef4f0] sm:text-lg">
            Laporan Portofolio Spring Boot &amp; HTTPie
          </h3>
          <p className="truncate font-mono text-[11px] text-[#8fa698]">
            {PDF_FILENAME} · {TOTAL_PAGES} halaman A4
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Page Stepper */}
          <div className="flex items-center rounded-lg border border-white/[0.1] bg-[#14201a] px-1">
            <button
              type="button"
              onClick={() => jumpToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label="Halaman sebelumnya"
              className="flex h-8 w-8 items-center justify-center rounded text-[#a6b7ac] transition-colors hover:text-[#eef4f0] disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-mono text-xs tabular-nums text-[#eef4f0]">
              {currentPage} / {TOTAL_PAGES}
            </span>
            <button
              type="button"
              onClick={() => jumpToPage(currentPage + 1)}
              disabled={currentPage >= TOTAL_PAGES}
              aria-label="Halaman berikutnya"
              className="flex h-8 w-8 items-center justify-center rounded text-[#a6b7ac] transition-colors hover:text-[#eef4f0] disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? 'Perkecil tampilan' : 'Perbesar tampilan'}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#14201a] px-3 text-xs font-medium text-[#cfe0d5] transition-colors hover:border-white/25 hover:text-[#eef4f0]"
          >
            {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{zoomed ? 'Pas Lebar' : 'Perbesar'}</span>
          </button>

          <a
            href={PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#14201a] px-3 text-xs font-medium text-[#cfe0d5] transition-colors hover:border-white/25 hover:text-[#eef4f0]"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Tab Baru</span>
          </a>

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#d4af37] px-3.5 text-xs font-semibold text-[#0b110e] transition-colors hover:bg-[#e6c864] disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {downloading ? 'Mengunduh...' : 'Unduh PDF'}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau PDF"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.1] bg-[#14201a] text-[#cfe0d5] transition-colors hover:border-white/30 hover:text-[#eef4f0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Scrollable A4 Document Body */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-3 py-6 sm:px-6"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div
          className={`mx-auto flex flex-col items-center gap-5 transition-all duration-200 ${
            zoomed ? 'max-w-[1040px]' : 'max-w-[760px]'
          }`}
        >
          {PAGE_NUMBERS.map((pageNum) => (
            <div
              key={pageNum}
              ref={(el) => {
                pageRefs.current[pageNum - 1] = el;
              }}
              className="w-full overflow-hidden rounded-lg border border-white/[0.12] bg-white shadow-2xl"
            >
              <img
                src={pageImageSrc(pageNum)}
                alt={`Halaman ${pageNum} dari ${TOTAL_PAGES} laporan ${PDF_FILENAME}`}
                loading={pageNum <= 2 ? 'eager' : 'lazy'}
                className="block h-auto w-full select-none"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
