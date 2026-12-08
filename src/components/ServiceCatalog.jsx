import { Check, Clock, HeartHandshake, Plus, Scissors, Sparkles } from 'lucide-react';
import { formatCurrency, formatDuration, SERVICE_CATEGORIES } from '../lib/formatters';

function getCategoryIcon(category) {
  switch (category) {
    case 'Cabello & Color':
      return <Sparkles className="h-4 w-4" />;
    case 'Barbería a Domicilio':
      return <Scissors className="h-4 w-4" />;
    case 'Bienestar & Cuerpo':
      return <HeartHandshake className="h-4 w-4" />;
    default:
      return <Sparkles className="h-4 w-4" />;
  }
}

export default function ServiceCatalog({
  services,
  loading,
  activeCategory,
  onSelectCategory,
  selectedServices,
  onToggleService,
}) {
  const categories = ['Todos', ...SERVICE_CATEGORIES];

  const filteredServices =
    activeCategory === 'Todos'
      ? services
      : services.filter((service) => service.category === activeCategory);

  const selectedIds = new Set(selectedServices.map((s) => s.id));

  return (
    <section id="catalogo" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-sandia">
          Menú de Experiencias
        </span>
        <h2 className="font-brand mt-1 text-3xl text-carbon sm:text-4xl">
          Elige tus servicios a domicilio
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-suave sm:text-base">
          Puedes combinar varios en una misma visita (ej. Secado + Manicura) y calculamos el
          tiempo y total al instante.
        </p>
      </div>

      {/* Category Filter Pills (Mobile scrollable) */}
      <div className="mt-7 flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center">
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                isActive
                  ? 'bg-sandia text-white shadow-soft'
                  : 'border border-palido bg-white text-suave hover:border-sandia hover:text-sandia'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Services Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-52 animate-pulse rounded-boutique border border-palido/60 bg-palido/25 p-5"
            />
          ))}
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="mt-8 rounded-boutique border border-palido bg-white p-8 text-center text-suave">
          No hay servicios disponibles en esta categoría por el momento.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service) => {
            const isSelected = selectedIds.has(service.id);
            return (
              <article
                key={service.id}
                className={`flex flex-col justify-between rounded-boutique border p-5 transition ${
                  isSelected
                    ? 'border-sandia bg-palido/25 shadow-soft'
                    : 'border-palido/70 bg-white shadow-card hover:border-palido'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-palido/60 px-3 py-1 text-[11px] font-semibold text-carbon">
                      <span className="text-sandia">{getCategoryIcon(service.category)}</span>
                      {service.category}
                    </span>
                    <span className="text-lg font-bold text-sandia">
                      {formatCurrency(service.price)}
                    </span>
                  </div>

                  <h3 className="font-brand mt-3 text-xl text-carbon">{service.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-suave">
                    {service.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-palido/50 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-suave">
                    <Clock className="h-4 w-4 text-sandia" />
                    {formatDuration(service.duration_minutes)}
                  </span>

                  <button
                    type="button"
                    onClick={() => onToggleService(service)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                      isSelected
                        ? 'bg-carbon text-white hover:bg-carbon/90'
                        : 'bg-sandia text-white shadow-sm hover:bg-sandia-hover'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="h-4 w-4" />
                        Agregado
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        Agregar a mi cita
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
