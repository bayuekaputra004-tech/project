import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  brandName: string;
}

const NAV_LINKS = [
  { href: '#profil', label: 'Profil' },
  { href: '#pendidikan', label: 'Pendidikan' },
  { href: '#karier-usaha', label: 'Usaha' },
  { href: '#proyek', label: 'Proyek' },
  { href: '#uji-api', label: 'Uji API' },
];

export function Navbar({ brandName }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeHref, setActiveHref] = useState('#profil');

  useEffect(() => {
    const updateScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      setScrollProgress(pct);

      let current = '#profil';
      for (const link of NAV_LINKS) {
        const el = document.querySelector(link.href);
        if (el) {
          const top = el.getBoundingClientRect().top;
          if (top <= 140) current = link.href;
        }
      }
      setActiveHref(current);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0b110e]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#profil"
          className="font-display-serif text-lg font-semibold tracking-tight text-[#d4af37] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37]"
        >
          {brandName}
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#a6b7ac]"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeHref === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-[#eef4f0] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#d4af37] after:transition-all after:duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37] ${
                  isActive
                    ? 'text-[#eef4f0] after:w-full'
                    : 'after:w-0 hover:after:w-full'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#kontak"
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#d4af37] px-4 py-2 text-xs font-semibold text-[#0b110e] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#e5c455] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
          >
            Hubungi
          </a>
          <button
            type="button"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 text-[#eef4f0] md:hidden hover:border-[#d4af37]/50 focus-visible:outline-2 focus-visible:outline-[#d4af37]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll progress indicator */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-transparent"
        aria-hidden="true"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-[#2e7d32] via-[#43a047] to-[#d4af37] transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${scrollProgress / 100})` }}
        />
      </div>

      {menuOpen && (
        <nav
          aria-label="Menu seluler"
          className="panel-enter border-t border-white/[0.08] bg-[#121c17] px-5 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex h-11 items-center text-sm font-medium text-[#dce8e0] hover:text-[#d4af37]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#kontak"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex h-11 items-center justify-center rounded-md bg-[#d4af37] px-4 text-sm font-semibold text-[#0b110e]"
            >
              Hubungi
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
