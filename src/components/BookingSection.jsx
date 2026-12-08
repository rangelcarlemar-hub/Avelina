import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Home,
  MapPin,
  MessageCircle,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  buildWhatsAppLink,
  DEFAULT_WHATSAPP_NUMBER,
  formatCurrency,
  formatDuration,
  TIME_SLOTS,
} from '../lib/formatters';

function getTodayDateString() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().split('T')[0];
}

export default function BookingSection({
  selectedServices,
  onRemoveService,
  onClearServices,
  onOpenAccount,
}) {
  const { user, profile, updateProfile } = useAuth();
  const minDate = useMemo(() => getTodayDateString(), []);

  const [appointmentDate, setAppointmentDate] = useState(minDate);
  const [appointmentTime, setAppointmentTime] = useState(TIME_SLOTS[0]);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [zone, setZone] = useState('');
  const [address, setAddress] = useState('');
  const [referencePoint, setReferencePoint] = useState('');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [saveAddressToProfile, setSaveAddressToProfile] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (!profile) return;
    if (profile.full_name && !clientName) setClientName(profile.full_name);
    if (profile.phone && !clientPhone) setClientPhone(profile.phone);
    if (profile.saved_address && !address) setAddress(profile.saved_address);
  }, [profile]);

  const totalPrice = useMemo(
    () => selectedServices.reduce((sum, s) => sum + Number(s.price || 0), 0),
    [selectedServices]
  );

  const totalMinutes = useMemo(
    () => selectedServices.reduce((sum, s) => sum + Number(s.duration_minutes || 0), 0),
    [selectedServices]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (selectedServices.length === 0) {
      setErrorMsg('Selecciona al menos un servicio del catálogo para agendar tu visita.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg(
        'Falta configurar VITE_SUPABASE_ANON_KEY en tu archivo .env.local para guardar reservas reales en Supabase.'
      );
      return;
    }

    const fullAddress = zone.trim()
      ? `${zone.trim()} — ${address.trim()}`
      : address.trim();

    setSubmitting(true);
    try {
      const payload = {
        client_id: user?.id ?? null,
        client_name: clientName.trim(),
        client_phone: clientPhone.trim(),
        address: fullAddress,
        reference_point: referencePoint.trim(),
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        services_selected: selectedServices.map((s) => ({
          id: s.id,
          name: s.name,
          category: s.category,
          price: Number(s.price),
          duration_minutes: Number(s.duration_minutes),
        })),
        total_price: totalPrice,
        special_requirements: specialRequirements.trim(),
        status: 'pending',
      };

      const { error } = await supabase.from('appointments').insert(payload);
      if (error) throw error;

      if (user && saveAddressToProfile) {
        await updateProfile({
          full_name: clientName.trim(),
          phone: clientPhone.trim(),
          saved_address: fullAddress,
        }).catch(() => {});
      }

      setConfirmedBooking({
        ...payload,
        total_minutes: totalMinutes,
      });
      onClearServices();
      setReferencePoint('');
      setSpecialRequirements('');
    } catch (err) {
      setErrorMsg(err.message || 'No pudimos registrar la cita. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    const waText = [
      `¡Hola Chongo! 🌸 Acabo de agendar mi cita a domicilio:`,
      `👤 Nombre: ${confirmedBooking.client_name}`,
      `📅 Fecha: ${confirmedBooking.appointment_date} a las ${confirmedBooking.appointment_time}`,
      `📍 Dirección: ${confirmedBooking.address}`,
      `✨ Servicios: ${confirmedBooking.services_selected.map((s) => s.name).join(', ')}`,
      `💖 Total estimado: ${formatCurrency(confirmedBooking.total_price)}`,
    ].join('\n');

    return (
      <section id="agendar" className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="rounded-boutique border border-palido bg-white p-6 text-center shadow-soft sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-palido/70 text-sandia">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 className="font-brand mt-4 text-3xl text-carbon">
            ¡Tu solicitud de cita fue recibida!
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-suave sm:text-base">
            Gracias, <strong className="text-carbon">{confirmedBooking.client_name}</strong>.
            Revisaremos tu horario y te confirmaremos por WhatsApp muy pronto.
          </p>

          <div className="mx-auto mt-6 max-w-md rounded-2xl border border-palido/80 bg-marfil p-5 text-left text-sm">
            <div className="flex justify-between py-1">
              <span className="text-suave">Fecha y hora:</span>
              <span className="font-semibold text-carbon">
                {confirmedBooking.appointment_date} · {confirmedBooking.appointment_time}
              </span>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <span className="text-suave">Domicilio:</span>
              <span className="text-right font-semibold text-carbon">
                {confirmedBooking.address}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-suave">Duración estimada:</span>
              <span className="font-semibold text-carbon">
                {formatDuration(confirmedBooking.total_minutes)}
              </span>
            </div>
            <div className="mt-2 flex justify-between border-t border-palido pt-2 text-base">
              <span className="font-semibold text-carbon">Total estimado:</span>
              <span className="font-bold text-sandia">
                {formatCurrency(confirmedBooking.total_price)}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={buildWhatsAppLink(DEFAULT_WHATSAPP_NUMBER, waText)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-sandia px-6 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:bg-sandia-hover sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" />
              Enviar resumen por WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setConfirmedBooking(null)}
              className="inline-flex w-full items-center justify-center rounded-full border border-palido bg-white px-6 py-3.5 text-sm font-semibold text-carbon transition hover:border-sandia hover:text-sandia sm:w-auto"
            >
              Agendar otra visita
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="agendar" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-sandia">
            Agenda en 1 minuto
          </span>
          <h2 className="font-brand mt-1 text-3xl text-carbon sm:text-4xl">
            Reserva tu visita a domicilio
          </h2>
          <p className="mt-1 text-sm text-suave sm:text-base">
            Sin registro obligatorio. Completa tus datos y llevamos todo a tu puerta.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAccount}
          className="inline-flex items-center gap-2 rounded-full border border-palido bg-white px-4 py-2 text-xs font-semibold text-carbon shadow-sm transition hover:border-sandia hover:text-sandia sm:text-sm"
        >
          <UserCheck className="h-4 w-4 text-sandia" />
          {user
            ? `Conectado como ${profile?.full_name || user.email}`
            : '¿Ya eres cliente? Inicia sesión para autocompletar'}
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Selected Services Summary Card */}
        <div className="lg:col-span-5">
          <div className="rounded-boutique border border-palido bg-white p-5 shadow-card sm:p-6">
            <div className="flex items-center justify-between border-b border-palido/60 pb-3.5">
              <h3 className="font-brand text-xl text-carbon">Tu selección</h3>
              <span className="rounded-full bg-palido/70 px-3 py-1 text-xs font-bold text-carbon">
                {selectedServices.length}{' '}
                {selectedServices.length === 1 ? 'servicio' : 'servicios'}
              </span>
            </div>

            {selectedServices.length === 0 ? (
              <div className="py-8 text-center">
                <Sparkles className="mx-auto h-8 w-8 text-palido" />
                <p className="mt-2 text-sm text-suave">
                  Aún no has agregado servicios a tu visita.
                </p>
                <a
                  href="#catalogo"
                  className="mt-4 inline-flex items-center rounded-full bg-palido/60 px-4 py-2 text-xs font-semibold text-carbon transition hover:bg-palido"
                >
                  Explorar catálogo ↑
                </a>
              </div>
            ) : (
              <ul className="divide-y divide-palido/40">
                {selectedServices.map((service) => (
                  <li
                    key={service.id}
                    className="flex items-center justify-between gap-3 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-carbon">
                        {service.name}
                      </p>
                      <p className="text-xs text-suave">
                        {formatDuration(service.duration_minutes)} ·{' '}
                        <span className="font-semibold text-sandia">
                          {formatCurrency(service.price)}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveService(service.id)}
                      className="rounded-full p-2 text-suave transition hover:bg-palido/40 hover:text-sandia"
                      aria-label={`Quitar ${service.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 space-y-2 rounded-2xl bg-marfil p-4 border border-palido/60">
              <div className="flex items-center justify-between text-sm text-suave">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-sandia" />
                  Tiempo estimado
                </span>
                <span className="font-semibold text-carbon">
                  {formatDuration(totalMinutes)}
                </span>
              </div>
              <div className="flex items-center justify-between text-base font-bold text-carbon">
                <span>Total estimado</span>
                <span className="text-xl text-sandia">{formatCurrency(totalPrice)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Home Visit Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-boutique border border-palido bg-white p-5 shadow-card sm:p-7 lg:col-span-7"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-suave">
                <Calendar className="h-3.5 w-3.5 text-sandia" />
                Fecha deseada
              </label>
              <input
                type="date"
                required
                min={minDate}
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm text-carbon outline-none transition focus:border-sandia focus:ring-2 focus:ring-sandia/20"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-suave">
                <Clock className="h-3.5 w-3.5 text-sandia" />
                Franja horaria
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setAppointmentTime(slot)}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      appointmentTime === slot
                        ? 'bg-sandia text-white shadow-sm'
                        : 'border border-palido bg-marfil text-carbon hover:border-sandia'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-suave">
                Nombre completo *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Valeria Mendoza"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm text-carbon outline-none transition focus:border-sandia focus:ring-2 focus:ring-sandia/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-suave">
                Teléfono (WhatsApp) *
              </label>
              <input
                type="tel"
                required
                placeholder="Ej. +58 412 123 4567"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm text-carbon outline-none transition focus:border-sandia focus:ring-2 focus:ring-sandia/20"
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-suave">
                <MapPin className="h-3.5 w-3.5 text-sandia" />
                Zona / Sector *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Las Mercedes / Altamira"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm text-carbon outline-none transition focus:border-sandia focus:ring-2 focus:ring-sandia/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-suave">
                Punto de referencia *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Frente a la panadería, portón blanco"
                value={referencePoint}
                onChange={(e) => setReferencePoint(e.target.value)}
                className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm text-carbon outline-none transition focus:border-sandia focus:ring-2 focus:ring-sandia/20"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-suave">
              <Home className="h-3.5 w-3.5 text-sandia" />
              Dirección exacta (Calle, edificio/casa, piso y apto) *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Calle Madrid, Res. Los Rosales, Piso 3, Apto 3B"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm text-carbon outline-none transition focus:border-sandia focus:ring-2 focus:ring-sandia/20"
            />
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-suave">
              Requerimientos especiales / Notas
            </label>
            <textarea
              rows={3}
              placeholder="Ej. Alergia a algún producto, largo o volumen del cabello, si hay mascota en casa o dónde estacionar."
              value={specialRequirements}
              onChange={(e) => setSpecialRequirements(e.target.value)}
              className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm text-carbon outline-none transition focus:border-sandia focus:ring-2 focus:ring-sandia/20"
            />
          </div>

          {user && (
            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-suave">
              <input
                type="checkbox"
                checked={saveAddressToProfile}
                onChange={(e) => setSaveAddressToProfile(e.target.checked)}
                className="h-4 w-4 rounded border-palido text-sandia focus:ring-sandia"
              />
              Guardar esta dirección y teléfono en mi perfil para futuras citas
            </label>
          )}

          {errorMsg && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-sandia px-6 py-4 text-base font-semibold text-white shadow-soft transition hover:bg-sandia-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Sparkles className="h-5 w-5" />
            {submitting ? 'Enviando solicitud...' : 'Confirmar Solicitud de Cita'}
          </button>
        </form>
      </div>
    </section>
  );
}
