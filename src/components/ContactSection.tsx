import { useState, FormEvent } from 'react';
import { Check, ExternalLink, Mail, MapPin, Phone, Send } from 'lucide-react';
import { Reveal } from './Reveal';
import type { ApiErrorResponse, ContactResponse, Profile } from '../types/portfolio';

interface ContactSectionProps {
  profile: Profile;
}

export function ContactSection({ profile }: ContactSectionProps) {
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [pesan, setPesan] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [bannerError, setBannerError] = useState('');
  const [receipt, setReceipt] = useState<ContactResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrors({});
    setBannerError('');
    setReceipt(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama, email, pesan }),
      });

      if (!response.ok) {
        const errPayload = (await response.json()) as ApiErrorResponse;
        setBannerError(errPayload.pesan || 'Gagal mengirim pesan.');
        if (errPayload.detail) {
          setErrors(errPayload.detail);
        }
        return;
      }

      const data = (await response.json()) as ContactResponse;
      setReceipt(data);
      setNama('');
      setEmail('');
      setPesan('');
    } catch {
      setBannerError('Tidak dapat menghubungi server. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="kontak" className="scroll-mt-20 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left info */}
          <Reveal variant="left" className="lg:col-span-5">
            <p className="text-xs font-medium text-[#d4af37]">Kolaborasi &amp; Pesan</p>
            <h2 className="mt-2 font-display-serif text-3xl font-semibold tracking-tight text-[#eef4f0] sm:text-4xl">
              Hubungi Saya
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#a6b7ac] sm:text-[15px]">
              Terbuka untuk diskusi proyek pengembangan web, integrasi RESTful API, riset teknologi perkebunan kelapa sawit, maupun kolaborasi ekosistem usaha.
            </p>

            <dl className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
              <div className="flex items-start gap-3.5 py-4">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#a6b7ac]">Email</dt>
                  <dd className="mt-0.5">
                    <a
                      href={`mailto:${profile.email}`}
                      className="font-medium text-[#eef4f0] hover:text-[#d4af37]"
                    >
                      {profile.email}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#a6b7ac]">Telepon</dt>
                  <dd className="mt-0.5">
                    <a
                      href={`tel:${profile.telepon.replace(/[^+\d]/g, '')}`}
                      className="font-medium text-[#eef4f0] tabular-nums hover:text-[#d4af37]"
                    >
                      {profile.telepon}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#8ce99a]" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#a6b7ac]">WhatsApp</dt>
                  <dd className="mt-0.5">
                    <a
                      href={`https://wa.me/${profile.whatsapp.replace(/^0/, '62').replace(/[^\d]/g, '')}`}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="font-medium text-[#8ce99a] tabular-nums hover:underline"
                    >
                      {profile.whatsapp}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#a6b7ac]">GitHub</dt>
                  <dd className="mt-0.5">
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="font-medium text-[#eef4f0] hover:text-[#d4af37]"
                    >
                      {profile.githubUrl.replace(/^https?:\/\//, '')}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#a6b7ac]">Kampus &amp; Lokasi</dt>
                  <dd className="mt-0.5 font-medium text-[#eef4f0]">
                    {profile.institusi} · {profile.lokasi}
                  </dd>
                </div>
              </div>
            </dl>
          </Reveal>

          {/* Right Form */}
          <Reveal variant="right" delay={100} className="rounded-xl border border-white/[0.08] bg-[#121c17] p-6 sm:p-8 lg:col-span-7">
            <h3 className="font-display-serif text-xl font-semibold text-[#eef4f0]">
              Formulir Pesan
            </h3>
            <p className="mt-1.5 text-xs text-[#a6b7ac]">
              Dikirim dan divalidasi langsung ke endpoint{' '}
              <span className="font-code text-[#dce8e0]">POST /api/contact</span>.
            </p>

            {receipt && (
              <div
                role="status"
                className="panel-enter mt-5 rounded-lg border border-[#43a047]/40 bg-[#18261f] p-4 text-sm text-[#eef4f0]"
              >
                <div className="flex items-center gap-2 font-semibold text-[#8ce99a]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{receipt.status} (HTTP 201 Created)</span>
                </div>
                <p className="mt-1.5 text-[#dce8e0]">{receipt.pesanDiterima}</p>
                <p className="mt-2 font-code text-xs text-[#a6b7ac] tabular-nums">
                  Nomor referensi #{receipt.id} · Atas nama {receipt.nama}
                </p>
              </div>
            )}

            {bannerError && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-red-400/35 bg-red-950/35 px-4 py-3 text-sm text-red-200"
              >
                {bannerError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-nama" className="block text-xs font-medium text-[#dce8e0]">
                    Nama Lengkap
                  </label>
                  <input
                    id="contact-nama"
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Nama Anda"
                    className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#0b110e] px-3.5 text-sm text-[#eef4f0] placeholder:text-[#a6b7ac]/55 focus:border-[#d4af37] focus:outline-none"
                  />
                  {errors.nama && <p className="mt-1.5 text-xs text-red-300">{errors.nama}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#dce8e0]">
                    Alamat Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@contoh.id"
                    className="mt-1.5 h-11 w-full rounded-md border border-white/15 bg-[#0b110e] px-3.5 text-sm text-[#eef4f0] placeholder:text-[#a6b7ac]/55 focus:border-[#d4af37] focus:outline-none"
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-red-300">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-pesan" className="block text-xs font-medium text-[#dce8e0]">
                  Pesan
                </label>
                <textarea
                  id="contact-pesan"
                  rows={5}
                  value={pesan}
                  onChange={(e) => setPesan(e.target.value)}
                  placeholder="Tuliskan pesan, tawaran kolaborasi, atau pertanyaan Anda..."
                  className="mt-1.5 w-full rounded-md border border-white/15 bg-[#0b110e] px-3.5 py-3 text-sm text-[#eef4f0] placeholder:text-[#a6b7ac]/55 focus:border-[#d4af37] focus:outline-none"
                />
                {errors.pesan && <p className="mt-1.5 text-xs text-red-300">{errors.pesan}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#d4af37] px-6 text-sm font-semibold text-[#0b110e] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e5c455] active:scale-[0.98] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {isSubmitting ? 'Mengirim Pesan...' : 'Kirim Pesan'}
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
