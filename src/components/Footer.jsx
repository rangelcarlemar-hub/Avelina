import { Instagram, Lock, MessageCircle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buildWhatsAppLink, DEFAULT_WHATSAPP_NUMBER } from '../lib/formatters';

function TikTokIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

export default function Footer() {
  const whatsappUrl = buildWhatsAppLink(
    DEFAULT_WHATSAPP_NUMBER,
    '¡Hola Chongo! 🌸 Quisiera consultar disponibilidad para un servicio a domicilio.'
  );

  return (
    <footer className="border-t border-palido/70 bg-white pb-24 pt-12 sm:pb-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div>
            <div className="flex items-center justify-center gap-2 md:justify-start">
              <Sparkles className="h-5 w-5 text-sandia" />
              <span className="font-brand text-2xl text-carbon">Chongo</span>
            </div>
            <p className="mt-1 text-sm text-suave">
              Estética, belleza y bienestar 100% a domicilio. Llevamos el salón a tu hogar.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-palido bg-marfil px-4 py-2.5 text-sm font-semibold text-carbon transition hover:border-sandia hover:text-sandia"
            >
              <Instagram className="h-4 w-4 text-sandia" />
              Instagram
            </a>

            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-palido bg-marfil px-4 py-2.5 text-sm font-semibold text-carbon transition hover:border-sandia hover:text-sandia"
            >
              <TikTokIcon className="h-4 w-4 text-sandia" />
              TikTok
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-sandia px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sandia-hover"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-palido/50 pt-6 text-xs text-suave sm:flex-row">
          <p>© {new Date().getFullYear()} Chongo · Todos los derechos reservados.</p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 font-medium text-suave transition hover:text-sandia"
          >
            <Lock className="h-3.5 w-3.5" />
            Acceso Administrativo
          </Link>
        </div>
      </div>
    </footer>
  );
}
