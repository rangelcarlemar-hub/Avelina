import { ArrowRight, Clock, Sparkles } from 'lucide-react';
import { formatCurrency, formatDuration } from '../lib/formatters';

export default function FloatingCartBar({ selectedServices }) {
  if (!selectedServices || selectedServices.length === 0) return null;

  const totalPrice = selectedServices.reduce((sum, s) => sum + Number(s.price || 0), 0);
  const totalMinutes = selectedServices.reduce(
    (sum, s) => sum + Number(s.duration_minutes || 0),
    0
  );

  return (
    <div className="fixed inset-x-0 bottom-3 z-30 mx-auto max-w-xl px-4">
      <a
        href="#agendar"
        className="flex items-center justify-between gap-3 rounded-full border border-palido bg-carbon/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md transition hover:bg-carbon"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sandia text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold sm:text-sm">
              {selectedServices.length}{' '}
              {selectedServices.length === 1 ? 'servicio elegido' : 'servicios elegidos'} ·{' '}
              <span className="text-palido">{formatCurrency(totalPrice)}</span>
            </p>
            <p className="flex items-center gap-1 text-[11px] text-white/75">
              <Clock className="h-3 w-3" />
              {formatDuration(totalMinutes)} estimados
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-sandia px-3.5 py-2 text-xs font-semibold text-white">
          Agendar
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </a>
    </div>
  );
}
