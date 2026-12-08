import { useEffect, useState } from 'react';
import { Calendar, LogOut, MapPin, Sparkles, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { APPOINTMENT_STATUSES, formatCurrency } from '../lib/formatters';

export default function ClientAccountModal({ isOpen, onClose }) {
  const { user, profile, signIn, signUp, signOut, updateProfile } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [savedAddress, setSavedAddress] = useState('');

  const [appointments, setAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !user || !supabase) return;

    setFullName(profile?.full_name || '');
    setPhone(profile?.phone || '');
    setSavedAddress(profile?.saved_address || '');

    setLoadingAppointments(true);
    supabase
      .from('appointments')
      .select('*')
      .eq('client_id', user.id)
      .order('appointment_date', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) {
          setAppointments(data);
        }
        setLoadingAppointments(false);
      });
  }, [isOpen, user, profile]);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    if (!isSupabaseConfigured) {
      setErrorMessage('Configura VITE_SUPABASE_ANON_KEY para habilitar cuentas de cliente.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signIn({ email, password });
        setStatusMessage('¡Bienvenida/o de vuelta!');
      } else {
        const res = await signUp({
          email,
          password,
          fullName,
          phone,
          savedAddress,
        });
        if (!res.session) {
          setStatusMessage(
            'Cuenta creada. Revisa tu correo electrónico para confirmar tu cuenta e iniciar sesión.'
          );
        } else {
          setStatusMessage('¡Cuenta creada con éxito!');
        }
      }
    } catch (err) {
      setErrorMessage(err.message || 'Ocurrió un error al autenticar.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');
    setSubmitting(true);
    try {
      await updateProfile({
        full_name: fullName,
        phone,
        saved_address: savedAddress,
      });
      setStatusMessage('Perfil actualizado correctamente.');
    } catch (err) {
      setErrorMessage(err.message || 'No se pudo actualizar tu perfil.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-carbon/45 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-marfil p-6 shadow-2xl sm:rounded-boutique">
        <div className="flex items-center justify-between border-b border-palido pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-palido text-sandia">
              <User className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-brand text-xl text-carbon">
                {user ? 'Mi Cuenta & Mis Citas' : 'Acceso de Clientes'}
              </h3>
              <p className="text-xs text-suave">
                Guarda tu dirección y consulta tu historial a domicilio
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-suave transition hover:bg-palido/50 hover:text-carbon"
            aria-label="Cerrar ventana"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!user ? (
          <div className="mt-5">
            <div className="grid grid-cols-2 gap-2 rounded-full bg-palido/40 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMessage('');
                }}
                className={`rounded-full py-2 text-xs font-semibold transition ${
                  mode === 'login' ? 'bg-white text-carbon shadow-sm' : 'text-suave'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMessage('');
                }}
                className={`rounded-full py-2 text-xs font-semibold transition ${
                  mode === 'register' ? 'bg-white text-carbon shadow-sm' : 'text-suave'
                }`}
              >
                Crear Cuenta Rápida
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="mt-5 space-y-3.5">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-suave">
                      Nombre completo
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ej. Camila Rojas"
                      className="w-full rounded-xl border border-palido bg-white px-3.5 py-2.5 text-sm outline-none focus:border-sandia"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-suave">
                      Teléfono (WhatsApp)
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+58 412 000 0000"
                      className="w-full rounded-xl border border-palido bg-white px-3.5 py-2.5 text-sm outline-none focus:border-sandia"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-suave">
                      Dirección habitual (opcional)
                    </label>
                    <input
                      type="text"
                      value={savedAddress}
                      onChange={(e) => setSavedAddress(e.target.value)}
                      placeholder="Sector, calle, edificio y apto"
                      className="w-full rounded-xl border border-palido bg-white px-3.5 py-2.5 text-sm outline-none focus:border-sandia"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-suave">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full rounded-xl border border-palido bg-white px-3.5 py-2.5 text-sm outline-none focus:border-sandia"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-suave">
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full rounded-xl border border-palido bg-white px-3.5 py-2.5 text-sm outline-none focus:border-sandia"
                />
              </div>

              {errorMessage && (
                <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">
                  {errorMessage}
                </p>
              )}
              {statusMessage && (
                <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">
                  {statusMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-sandia py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-sandia-hover disabled:opacity-60"
              >
                {submitting
                  ? 'Procesando...'
                  : mode === 'login'
                    ? 'Entrar a mi cuenta'
                    : 'Registrarme'}
              </button>
            </form>
          </div>
        ) : (
          <div className="mt-5 space-y-6">
            {/* Saved Address Form */}
            <form
              onSubmit={handleSaveProfile}
              className="space-y-3 rounded-2xl border border-palido bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sandia">
                  <MapPin className="h-3.5 w-3.5" />
                  Datos guardados
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-suave hover:text-sandia"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Salir
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nombre completo"
                  className="rounded-xl border border-palido bg-marfil px-3 py-2 text-sm outline-none focus:border-sandia"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="WhatsApp"
                  className="rounded-xl border border-palido bg-marfil px-3 py-2 text-sm outline-none focus:border-sandia"
                />
              </div>
              <input
                type="text"
                value={savedAddress}
                onChange={(e) => setSavedAddress(e.target.value)}
                placeholder="Dirección guardada"
                className="w-full rounded-xl border border-palido bg-marfil px-3 py-2 text-sm outline-none focus:border-sandia"
              />

              {statusMessage && (
                <p className="text-xs font-medium text-emerald-700">{statusMessage}</p>
              )}
              {errorMessage && (
                <p className="text-xs font-medium text-rose-700">{errorMessage}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-carbon px-4 py-2 text-xs font-semibold text-white transition hover:bg-carbon/90"
              >
                Guardar dirección
              </button>
            </form>

            {/* Client Appointment History */}
            <div>
              <h4 className="flex items-center gap-1.5 text-sm font-bold text-carbon">
                <Calendar className="h-4 w-4 text-sandia" />
                Historial de citas
              </h4>

              {loadingAppointments ? (
                <p className="mt-3 text-xs text-suave">Cargando tus citas...</p>
              ) : appointments.length === 0 ? (
                <div className="mt-3 rounded-2xl border border-palido/60 bg-white p-5 text-center text-xs text-suave">
                  <Sparkles className="mx-auto mb-1.5 h-5 w-5 text-palido" />
                  Aún no tienes citas asociadas a esta cuenta.
                </div>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {appointments.map((apt) => {
                    const statusInfo = APPOINTMENT_STATUSES[apt.status] || {
                      label: apt.status,
                      badgeClass: 'bg-slate-100 text-suave border-slate-200',
                    };
                    return (
                      <li
                        key={apt.id}
                        className="rounded-2xl border border-palido/70 bg-white p-3.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-carbon">
                            {apt.appointment_date} ·{' '}
                            {String(apt.appointment_time || '').slice(0, 5)}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo.badgeClass}`}
                          >
                            {statusInfo.label}
                          </span>
                        </div>
                        <p className="mt-1 text-suave">
                          {Array.isArray(apt.services_selected)
                            ? apt.services_selected.map((s) => s.name).join(' + ')
                            : 'Servicios a domicilio'}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between text-carbon">
                          <span className="truncate text-suave">{apt.address}</span>
                          <span className="font-bold text-sandia">
                            {formatCurrency(apt.total_price)}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
