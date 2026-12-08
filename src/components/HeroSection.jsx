import { CalendarHeart, Clock, Home, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import PetalCanvas from './PetalCanvas';
import { buildWhatsAppLink, DEFAULT_WHATSAPP_NUMBER } from '../lib/formatters';

export default function HeroSection() {
  const quickWhatsAppUrl = buildWhatsAppLink(
    DEFAULT_WHATSAPP_NUMBER,
    '¡Hola Chongo! 🌸 Vengo de redes sociales y quiero información sobre sus servicios a domicilio.'
  );

  return (
    <section className="relative overflow-hidden border-b border-palido/60 bg-marfil">
      <PetalCanvas />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-palido bg-white/85 px-4 py-1.5 text-xs font-semibold text-sandia shadow-sm backdrop-blur-sm sm:text-sm">
            <Home className="h-4 w-4" />
            <span>Servicio Boutique 100% a Domicilio · Sin salir de casa</span>
          </div>

          <h1 className="font-brand text-3xl leading-snug text-carbon sm:text-5xl sm:leading-tight">
            Belleza y bienestar profesional en la comodidad de tu hogar
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-suave sm:text-lg">
            Peluquería, barbería, uñas y masajes hasta la puerta de tu casa. Arma tu combo de
            servicios en minutos y elige el horario que mejor se adapte a tu día.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <a
              href="#agendar"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-sandia px-7 py-4 text-base font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-sandia-hover"
            >
              <CalendarHeart className="h-5 w-5" />
              Agendar Cita
            </a>

            <a
              href={quickWhatsAppUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-palido bg-white/95 px-6 py-4 text-base font-semibold text-carbon shadow-sm transition hover:border-sandia hover:text-sandia"
            >
              <MessageCircle className="h-5 w-5 text-sandia" />
              Escríbenos por WhatsApp
            </a>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-palido/70 bg-white/85 p-3.5 backdrop-blur-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-palido/60 text-sandia">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-carbon">Multi-servicio</p>
                <p className="text-xs text-suave">Combina cabello, uñas y spa en 1 visita</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-palido/70 bg-white/85 p-3.5 backdrop-blur-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-palido/60 text-sandia">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-carbon">Estética higienizada</p>
                <p className="text-xs text-suave">Kit esterilizado e insumos de salón</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-palido/70 bg-white/85 p-3.5 backdrop-blur-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-palido/60 text-sandia">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-carbon">Reserva sin fricción</p>
                <p className="text-xs text-suave">Agenda directo sin registro obligatorio</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
