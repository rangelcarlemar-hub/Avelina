import { MapPin, Sparkles, Truck } from 'lucide-react';

const STEPS = [
  {
    number: '1',
    title: 'Eliges tus servicios',
    description:
      'Explora el catálogo y agrega uno o varios tratamientos para disfrutar en la misma visita.',
    icon: Sparkles,
  },
  {
    number: '2',
    title: 'Indicas tu dirección y horario',
    description:
      'Selecciona fecha, franja horaria y cuéntanos detalles de tu hogar o requerimientos especiales.',
    icon: MapPin,
  },
  {
    number: '3',
    title: 'Vamos hasta ti',
    description:
      'Confirmamos tu cita por WhatsApp y nuestra especialista llega puntual con todo el equipo.',
    icon: Truck,
  },
];

export default function HowItWorks() {
  return (
    <section
      id="como-funciona"
      className="border-y border-palido/60 bg-palido/25 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-sandia">
            Experiencia sin estrés
          </span>
          <h2 className="font-brand mt-1 text-3xl text-carbon sm:text-4xl">
            ¿Cómo funciona?
          </h2>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative rounded-boutique border border-palido bg-white p-6 shadow-card"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-palido/70 text-sandia">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="font-brand text-3xl text-palido">0{step.number}</span>
                </div>
                <h3 className="font-brand mt-4 text-xl text-carbon">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-suave">{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
