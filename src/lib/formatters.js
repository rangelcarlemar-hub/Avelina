export const SERVICE_CATEGORIES = [
  'Cabello & Color',
  'Barbería a Domicilio',
  'Uñas',
  'Bienestar & Cuerpo',
];

export const APPOINTMENT_STATUSES = {
  pending: {
    label: 'Pendiente',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  confirmed: {
    label: 'Confirmada',
    badgeClass: 'bg-pink-50 text-sandia border-palido',
  },
  on_the_way: {
    label: 'En Camino',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  completed: {
    label: 'Completada',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  cancelled: {
    label: 'Cancelada',
    badgeClass: 'bg-slate-100 text-suave border-slate-200',
  },
};

export const TIME_SLOTS = [
  '09:00',
  '10:30',
  '12:00',
  '14:00',
  '15:30',
  '17:00',
  '18:30',
];

export const DEFAULT_WHATSAPP_NUMBER =
  import.meta.env.VITE_WHATSAPP_NUMBER || '584120000000';

export function formatCurrency(value) {
  const amount = Number(value) || 0;
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDuration(minutes) {
  const mins = Number(minutes) || 0;
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function cleanPhoneForWhatsApp(phone) {
  return String(phone || '').replace(/[^\d]/g, '');
}

export function buildWhatsAppLink(phone, message) {
  const cleaned = cleanPhoneForWhatsApp(phone) || cleanPhoneForWhatsApp(DEFAULT_WHATSAPP_NUMBER);
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function buildAdminConfirmWhatsAppMessage(appointment) {
  const servicesList = Array.isArray(appointment.services_selected)
    ? appointment.services_selected.map((s) => `• ${s.name}`).join('\n')
    : '';
  return [
    `¡Hola ${appointment.client_name}! 🌸`,
    `Te escribimos de *Chongo · Belleza a Domicilio* para confirmar tu cita:`,
    `📅 Fecha: ${appointment.appointment_date}`,
    `⏰ Hora: ${String(appointment.appointment_time || '').slice(0, 5)}`,
    `📍 Dirección: ${appointment.address}`,
    servicesList ? `✨ Servicios:\n${servicesList}` : '',
    `💖 Total estimado: ${formatCurrency(appointment.total_price)}`,
    `¡Nuestro equipo llegará puntual a consentirte!`,
  ]
    .filter(Boolean)
    .join('\n');
}
