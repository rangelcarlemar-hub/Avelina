import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarCheck,
  Edit3,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Plus,
  RefreshCw,
  Scissors,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  APPOINTMENT_STATUSES,
  buildAdminConfirmWhatsAppMessage,
  buildWhatsAppLink,
  formatCurrency,
  formatDuration,
  SERVICE_CATEGORIES,
} from '../lib/formatters';

const EMPTY_SERVICE_FORM = {
  id: null,
  name: '',
  category: SERVICE_CATEGORIES[0],
  description: '',
  price: '',
  duration_minutes: '45',
  is_active: true,
};

export default function AdminPage() {
  const { user, profile, loading, isAdmin, signIn, signOut } = useAuth();

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard tabs & data
  const [activeTab, setActiveTab] = useState('appointments'); // 'appointments' | 'clients' | 'services'
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Appointments filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Service form modal/panel state
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE_FORM);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [savingService, setSavingService] = useState(false);

  const loadAdminData = useCallback(async () => {
    if (!supabase || !isAdmin) return;
    setDataLoading(true);
    try {
      const [aptRes, srvRes, profRes] = await Promise.all([
        supabase
          .from('appointments')
          .select('*')
          .order('appointment_date', { ascending: false })
          .order('appointment_time', { ascending: true }),
        supabase
          .from('services')
          .select('*')
          .order('category', { ascending: true })
          .order('price', { ascending: true }),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      ]);

      if (!aptRes.error && aptRes.data) setAppointments(aptRes.data);
      if (!srvRes.error && srvRes.data) setServices(srvRes.data);
      if (!profRes.error && profRes.data) setProfiles(profRes.data);
    } finally {
      setDataLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!isSupabaseConfigured) {
      setAuthError('Falta configurar VITE_SUPABASE_ANON_KEY en .env.local.');
      return;
    }
    setAuthSubmitting(true);
    try {
      await signIn({ email, password });
    } catch (err) {
      setAuthError(err.message || 'Credenciales inválidas.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleStatusChange = async (appointmentId, nextStatus) => {
    if (!supabase) return;
    setFeedback('');
    const { error } = await supabase
      .from('appointments')
      .update({ status: nextStatus })
      .eq('id', appointmentId);

    if (error) {
      setFeedback(`Error actualizando estado: ${error.message}`);
      return;
    }

    setAppointments((prev) =>
      prev.map((apt) => (apt.id === appointmentId ? { ...apt, status: nextStatus } : apt))
    );
    setFeedback('Estado de la cita actualizado.');
  };

  const handleOpenCreateService = () => {
    setServiceForm(EMPTY_SERVICE_FORM);
    setShowServiceForm(true);
  };

  const handleOpenEditService = (service) => {
    setServiceForm({
      id: service.id,
      name: service.name,
      category: service.category,
      description: service.description || '',
      price: String(service.price),
      duration_minutes: String(service.duration_minutes),
      is_active: Boolean(service.is_active),
    });
    setShowServiceForm(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setSavingService(true);
    setFeedback('');

    const payload = {
      name: serviceForm.name.trim(),
      category: serviceForm.category,
      description: serviceForm.description.trim(),
      price: Number(serviceForm.price),
      duration_minutes: Number(serviceForm.duration_minutes),
      is_active: serviceForm.is_active,
    };

    try {
      if (serviceForm.id) {
        const { data, error } = await supabase
          .from('services')
          .update(payload)
          .eq('id', serviceForm.id)
          .select()
          .single();
        if (error) throw error;
        setServices((prev) => prev.map((s) => (s.id === data.id ? data : s)));
        setFeedback('Servicio actualizado correctamente.');
      } else {
        const { data, error } = await supabase
          .from('services')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        setServices((prev) => [...prev, data]);
        setFeedback('Servicio creado correctamente.');
      }
      setShowServiceForm(false);
      setServiceForm(EMPTY_SERVICE_FORM);
    } catch (err) {
      setFeedback(`Error guardando servicio: ${err.message}`);
    } finally {
      setSavingService(false);
    }
  };

  const handleToggleServiceActive = async (service) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('services')
      .update({ is_active: !service.is_active })
      .eq('id', service.id)
      .select()
      .single();

    if (!error && data) {
      setServices((prev) => prev.map((s) => (s.id === data.id ? data : s)));
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (!supabase) return;
    const confirmed = window.confirm('¿Seguro que deseas eliminar este servicio del catálogo?');
    if (!confirmed) return;

    const { error } = await supabase.from('services').delete().eq('id', serviceId);
    if (!error) {
      setServices((prev) => prev.filter((s) => s.id !== serviceId));
      setFeedback('Servicio eliminado.');
    }
  };

  // Filtered appointments
  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((apt) => {
      const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
      const matchesQuery =
        !q ||
        apt.client_name?.toLowerCase().includes(q) ||
        apt.client_phone?.toLowerCase().includes(q) ||
        apt.address?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [appointments, statusFilter, searchQuery]);

  // Basic CRM built by merging registered profiles + appointments history
  const crmClients = useMemo(() => {
    const map = new Map();

    profiles
      .filter((p) => p.role !== 'admin')
      .forEach((p) => {
        const key = p.id;
        map.set(key, {
          key,
          name: p.full_name || 'Cliente registrado',
          phone: p.phone || 'Sin teléfono',
          addresses: p.saved_address ? [p.saved_address] : [],
          visits: 0,
          totalSpent: 0,
          notes: [],
          servicesHistory: [],
        });
      });

    appointments.forEach((apt) => {
      const normalizedPhone = String(apt.client_phone || '').replace(/[^\d]/g, '');
      const key = apt.client_id || `guest-${normalizedPhone || apt.client_name}`;

      if (!map.has(key)) {
        map.set(key, {
          key,
          name: apt.client_name,
          phone: apt.client_phone,
          addresses: [],
          visits: 0,
          totalSpent: 0,
          notes: [],
          servicesHistory: [],
        });
      }

      const entry = map.get(key);
      entry.visits += 1;
      if (apt.status !== 'cancelled') {
        entry.totalSpent += Number(apt.total_price || 0);
      }
      if (apt.address && !entry.addresses.includes(apt.address)) {
        entry.addresses.push(apt.address);
      }
      if (apt.special_requirements && !entry.notes.includes(apt.special_requirements)) {
        entry.notes.push(apt.special_requirements);
      }
      if (Array.isArray(apt.services_selected)) {
        apt.services_selected.forEach((s) => {
          if (s.name) entry.servicesHistory.push(s.name);
        });
      }
    });

    const q = searchQuery.trim().toLowerCase();
    return Array.from(map.values()).filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.addresses.some((a) => a.toLowerCase().includes(q))
    );
  }, [profiles, appointments, searchQuery]);

  const stats = useMemo(
    () => ({
      pending: appointments.filter((a) => a.status === 'pending').length,
      confirmed: appointments.filter((a) => a.status === 'confirmed').length,
      onTheWay: appointments.filter((a) => a.status === 'on_the_way').length,
      completed: appointments.filter((a) => a.status === 'completed').length,
    }),
    [appointments]
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-marfil text-suave">
        Cargando panel administrativo...
      </div>
    );
  }

  // Unauthenticated view -> Admin Login
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-marfil px-4 py-12">
        <div className="w-full max-w-md rounded-boutique border border-palido bg-white p-7 shadow-soft">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-suave hover:text-sandia"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver a la tienda
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full bg-palido/60 px-3 py-1 text-[11px] font-semibold text-carbon">
              <Lock className="h-3 w-3 text-sandia" />
              Área privada
            </span>
          </div>

          <div className="mt-6 text-center">
            <h1 className="font-brand text-3xl text-carbon">Chongo Admin</h1>
            <p className="mt-1 text-sm text-suave">
              Ingresa con tu cuenta de administradora para gestionar reservas y catálogo.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-suave">
                Correo electrónico
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@chongo.com"
                className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm outline-none focus:border-sandia"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-suave">
                Contraseña
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm outline-none focus:border-sandia"
              />
            </div>

            {authError && (
              <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full rounded-full bg-sandia py-3.5 text-sm font-semibold text-white shadow-soft transition hover:bg-sandia-hover disabled:opacity-60"
            >
              {authSubmitting ? 'Verificando...' : 'Iniciar Sesión Admin'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Logged in, but not an admin
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-marfil px-4">
        <div className="max-w-md rounded-boutique border border-palido bg-white p-8 text-center shadow-card">
          <ShieldAlert className="mx-auto h-12 w-12 text-sandia" />
          <h1 className="font-brand mt-3 text-2xl text-carbon">Acceso restringido</h1>
          <p className="mt-2 text-sm text-suave">
            Tu cuenta (<strong>{user.email}</strong>) tiene rol{' '}
            <code className="rounded bg-palido/50 px-1.5 py-0.5 text-carbon">
              {profile?.role || 'client'}
            </code>
            . Solo usuarios con rol{' '}
            <code className="rounded bg-palido/50 px-1.5 py-0.5 text-carbon">admin</code>{' '}
            pueden acceder a este panel.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              to="/"
              className="rounded-full border border-palido px-5 py-2.5 text-xs font-semibold text-carbon hover:border-sandia"
            >
              Ir al inicio
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="rounded-full bg-sandia px-5 py-2.5 text-xs font-semibold text-white hover:bg-sandia-hover"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-marfil text-carbon">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 border-b border-palido bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="rounded-full border border-palido p-2 text-suave transition hover:border-sandia hover:text-sandia"
              title="Ver sitio público"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="font-brand text-xl text-carbon sm:text-2xl">
                Chongo · Panel Admin
              </h1>
              <p className="text-[11px] text-suave">
                Logística a domicilio · {profile?.full_name || user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAdminData}
              className="inline-flex items-center gap-1.5 rounded-full border border-palido bg-marfil px-3 py-2 text-xs font-semibold text-carbon transition hover:border-sandia"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Actualizar</span>
            </button>

            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-full bg-carbon px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-carbon/90"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('appointments')}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'appointments'
                ? 'bg-sandia text-white shadow-sm'
                : 'bg-marfil text-suave hover:text-carbon'
            }`}
          >
            <CalendarCheck className="h-4 w-4" />
            Citas ({appointments.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('clients')}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'clients'
                ? 'bg-sandia text-white shadow-sm'
                : 'bg-marfil text-suave hover:text-carbon'
            }`}
          >
            <Users className="h-4 w-4" />
            Clientes CRM ({crmClients.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('services')}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'services'
                ? 'bg-sandia text-white shadow-sm'
                : 'bg-marfil text-suave hover:text-carbon'
            }`}
          >
            <Scissors className="h-4 w-4" />
            Catálogo ({services.length})
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {feedback && (
          <div className="mb-5 flex items-center justify-between rounded-2xl border border-palido bg-white px-4 py-3 text-xs font-semibold text-carbon shadow-sm">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback('')}
              className="text-sandia hover:underline"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* TAB 1: APPOINTMENTS DASHBOARD */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                <p className="text-xs font-medium text-amber-700">Pendientes</p>
                <p className="mt-1 text-2xl font-bold text-carbon">{stats.pending}</p>
              </div>
              <div className="rounded-2xl border border-palido bg-pink-50/70 p-4">
                <p className="text-xs font-medium text-sandia">Confirmadas</p>
                <p className="mt-1 text-2xl font-bold text-carbon">{stats.confirmed}</p>
              </div>
              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
                <p className="text-xs font-medium text-sky-700">En Camino</p>
                <p className="mt-1 text-2xl font-bold text-carbon">{stats.onTheWay}</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-xs font-medium text-emerald-700">Completadas</p>
                <p className="mt-1 text-2xl font-bold text-carbon">{stats.completed}</p>
              </div>
            </div>

            {/* Search & Status Filters */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    statusFilter === 'all'
                      ? 'bg-carbon text-white'
                      : 'border border-palido bg-white text-suave'
                  }`}
                >
                  Todas
                </button>
                {Object.entries(APPOINTMENT_STATUSES).map(([key, info]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      statusFilter === key
                        ? 'bg-sandia text-white'
                        : 'border border-palido bg-white text-suave'
                    }`}
                  >
                    {info.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-suave" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar cliente o zona..."
                  className="w-full rounded-full border border-palido bg-white py-2 pl-9 pr-4 text-xs outline-none focus:border-sandia"
                />
              </div>
            </div>

            {filteredAppointments.length === 0 ? (
              <div className="rounded-boutique border border-palido bg-white p-10 text-center text-sm text-suave">
                No hay citas que coincidan con este filtro.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {filteredAppointments.map((apt) => {
                  const statusMeta =
                    APPOINTMENT_STATUSES[apt.status] || APPOINTMENT_STATUSES.pending;
                  const waHref = buildWhatsAppLink(
                    apt.client_phone,
                    buildAdminConfirmWhatsAppMessage(apt)
                  );

                  return (
                    <article
                      key={apt.id}
                      className="rounded-boutique border border-palido bg-white p-5 shadow-card"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-brand text-xl text-carbon">
                            {apt.client_name}
                          </h3>
                          <p className="text-xs font-medium text-suave">
                            {apt.client_phone}
                          </p>
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <div className="mt-4 space-y-1.5 rounded-2xl bg-marfil p-3.5 text-xs">
                        <p className="font-semibold text-carbon">
                          📅 {apt.appointment_date} · ⏰{' '}
                          {String(apt.appointment_time || '').slice(0, 5)}
                        </p>
                        <p className="flex items-start gap-1.5 text-suave">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sandia" />
                          <span>
                            <strong className="text-carbon">{apt.address}</strong>
                            {apt.reference_point ? ` (Ref: ${apt.reference_point})` : ''}
                          </span>
                        </p>
                        {apt.special_requirements && (
                          <p className="rounded-lg bg-palido/40 px-2.5 py-1.5 text-carbon">
                            📝 <strong>Notas:</strong> {apt.special_requirements}
                          </p>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="text-suave">
                          {Array.isArray(apt.services_selected) &&
                            apt.services_selected.map((s) => s.name).join(' + ')}
                        </div>
                        <span className="text-base font-bold text-sandia">
                          {formatCurrency(apt.total_price)}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-palido/60 pt-4">
                        <select
                          value={apt.status}
                          onChange={(e) => handleStatusChange(apt.id, e.target.value)}
                          className="rounded-full border border-palido bg-marfil px-3.5 py-2 text-xs font-semibold text-carbon outline-none focus:border-sandia"
                        >
                          {Object.entries(APPOINTMENT_STATUSES).map(([key, info]) => (
                            <option key={key} value={key}>
                              Estado: {info.label}
                            </option>
                          ))}
                        </select>

                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-sandia px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-sandia-hover"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Confirmar por WhatsApp
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CRM DE CLIENTES */}
        {activeTab === 'clients' && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-brand text-2xl text-carbon">
                  Base de Datos de Clientes
                </h2>
                <p className="text-xs text-suave">
                  Direcciones guardadas, historial de servicios y notas previas.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-suave" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filtrar clientes..."
                  className="w-full rounded-full border border-palido bg-white py-2 pl-9 pr-4 text-xs outline-none focus:border-sandia"
                />
              </div>
            </div>

            {crmClients.length === 0 ? (
              <div className="rounded-boutique border border-palido bg-white p-10 text-center text-sm text-suave">
                Todavía no hay clientes registrados o con reservas.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {crmClients.map((client) => (
                  <article
                    key={client.key}
                    className="rounded-boutique border border-palido bg-white p-5 shadow-card"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-brand text-xl text-carbon">{client.name}</h3>
                        <p className="text-xs font-medium text-suave">{client.phone}</p>
                      </div>
                      <div className="text-right">
                        <span className="rounded-full bg-palido/70 px-3 py-1 text-xs font-bold text-carbon">
                          {client.visits} {client.visits === 1 ? 'visita' : 'visitas'}
                        </span>
                        <p className="mt-1 text-xs font-bold text-sandia">
                          {formatCurrency(client.totalSpent)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 text-xs">
                      <div>
                        <p className="font-semibold text-carbon">Direcciones:</p>
                        <p className="text-suave">
                          {client.addresses.length > 0
                            ? client.addresses.join(' | ')
                            : 'Sin dirección guardada'}
                        </p>
                      </div>

                      {client.servicesHistory.length > 0 && (
                        <div>
                          <p className="font-semibold text-carbon">Servicios solicitados:</p>
                          <p className="text-suave">
                            {Array.from(new Set(client.servicesHistory)).join(', ')}
                          </p>
                        </div>
                      )}

                      {client.notes.length > 0 && (
                        <div className="rounded-xl bg-marfil p-2.5 text-suave">
                          <strong className="text-carbon">Requerimientos previos:</strong>{' '}
                          {client.notes.join(' · ')}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: GESTOR DE SERVICIOS (CRUD) */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-brand text-2xl text-carbon">Gestor del Catálogo</h2>
                <p className="text-xs text-suave">
                  Crea, edita precios o activa/desactiva servicios en tiempo real.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenCreateService}
                className="inline-flex items-center gap-2 rounded-full bg-sandia px-5 py-2.5 text-xs font-semibold text-white shadow-soft transition hover:bg-sandia-hover sm:text-sm"
              >
                <Plus className="h-4 w-4" />
                Nuevo Servicio
              </button>
            </div>

            {showServiceForm && (
              <form
                onSubmit={handleSaveService}
                className="rounded-boutique border border-sandia/50 bg-white p-5 shadow-soft sm:p-6"
              >
                <div className="flex items-center justify-between border-b border-palido pb-3">
                  <h3 className="font-brand text-xl text-carbon">
                    {serviceForm.id ? 'Editar Servicio' : 'Crear Nuevo Servicio'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowServiceForm(false)}
                    className="text-xs font-semibold text-suave hover:text-carbon"
                  >
                    Cancelar
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-suave">
                      Nombre del servicio *
                    </label>
                    <input
                      type="text"
                      required
                      value={serviceForm.name}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, name: e.target.value })
                      }
                      placeholder="Ej. Secado & Ondas"
                      className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm outline-none focus:border-sandia"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-suave">
                      Categoría *
                    </label>
                    <select
                      value={serviceForm.category}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, category: e.target.value })
                      }
                      className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm outline-none focus:border-sandia"
                    >
                      {SERVICE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-suave">
                      Precio base (USD) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.5"
                      value={serviceForm.price}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, price: e.target.value })
                      }
                      className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm outline-none focus:border-sandia"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-suave">
                      Duración estimada (minutos) *
                    </label>
                    <input
                      type="number"
                      required
                      min="10"
                      step="5"
                      value={serviceForm.duration_minutes}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          duration_minutes: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm outline-none focus:border-sandia"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="mb-1 block text-xs font-semibold text-suave">
                    Descripción breve *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={serviceForm.description}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, description: e.target.value })
                    }
                    className="w-full rounded-xl border border-palido bg-marfil px-3.5 py-2.5 text-sm outline-none focus:border-sandia"
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-carbon">
                    <input
                      type="checkbox"
                      checked={serviceForm.is_active}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, is_active: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-palido text-sandia focus:ring-sandia"
                    />
                    Servicio activo en el catálogo público
                  </label>

                  <button
                    type="submit"
                    disabled={savingService}
                    className="rounded-full bg-sandia px-6 py-2.5 text-xs font-semibold text-white shadow-soft transition hover:bg-sandia-hover disabled:opacity-60"
                  >
                    {savingService ? 'Guardando...' : 'Guardar Servicio'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <article
                  key={service.id}
                  className={`flex flex-col justify-between rounded-boutique border p-5 transition ${
                    service.is_active
                      ? 'border-palido bg-white shadow-card'
                      : 'border-slate-200 bg-slate-50 opacity-75'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-palido/60 px-2.5 py-1 text-[11px] font-semibold text-carbon">
                        <Sparkles className="h-3 w-3 text-sandia" />
                        {service.category}
                      </span>
                      <span className="font-bold text-sandia">
                        {formatCurrency(service.price)}
                      </span>
                    </div>
                    <h3 className="font-brand mt-3 text-lg text-carbon">{service.name}</h3>
                    <p className="mt-1 text-xs text-suave">{service.description}</p>
                    <p className="mt-2 text-xs font-medium text-carbon">
                      ⏱ {formatDuration(service.duration_minutes)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-palido/60 pt-3">
                    <button
                      type="button"
                      onClick={() => handleToggleServiceActive(service)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        service.is_active
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-200 text-suave'
                      }`}
                    >
                      {service.is_active ? 'Activo' : 'Inactivo'}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditService(service)}
                        className="rounded-full p-2 text-suave hover:bg-palido/50 hover:text-carbon"
                        aria-label="Editar servicio"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(service.id)}
                        className="rounded-full p-2 text-suave hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Eliminar servicio"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
