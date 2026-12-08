import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import ServiceCatalog from '../components/ServiceCatalog';
import HowItWorks from '../components/HowItWorks';
import BookingSection from '../components/BookingSection';
import Footer from '../components/Footer';
import FloatingCartBar from '../components/FloatingCartBar';
import ClientAccountModal from '../components/ClientAccountModal';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { SEED_SERVICES } from '../data/seedServices';

export default function LandingPage() {
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [selectedServices, setSelectedServices] = useState([]);
  const [accountModalOpen, setAccountModalOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchServices() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) {
          setServices(SEED_SERVICES);
          setLoadingServices(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('category', { ascending: true })
        .order('price', { ascending: true });

      if (!active) return;

      if (error || !data || data.length === 0) {
        setServices(SEED_SERVICES);
      } else {
        setServices(data);
      }
      setLoadingServices(false);
    }

    fetchServices();
    return () => {
      active = false;
    };
  }, []);

  const handleToggleService = (service) => {
    setSelectedServices((prev) => {
      const exists = prev.some((item) => item.id === service.id);
      if (exists) {
        return prev.filter((item) => item.id !== service.id);
      }
      return [...prev, service];
    });
  };

  const handleRemoveService = (serviceId) => {
    setSelectedServices((prev) => prev.filter((item) => item.id !== serviceId));
  };

  const handleClearServices = () => {
    setSelectedServices([]);
  };

  return (
    <div className="min-h-screen bg-marfil text-carbon">
      {!isSupabaseConfigured && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-800">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            Modo vista previa local: agrega{' '}
            <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
              VITE_SUPABASE_ANON_KEY
            </code>{' '}
            en <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">.env.local</code>{' '}
            para guardar citas reales en Supabase.
          </span>
        </div>
      )}

      <Navbar
        selectedCount={selectedServices.length}
        onOpenAccount={() => setAccountModalOpen(true)}
      />

      <main>
        <HeroSection />
        <ServiceCatalog
          services={services}
          loading={loadingServices}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          selectedServices={selectedServices}
          onToggleService={handleToggleService}
        />
        <HowItWorks />
        <BookingSection
          selectedServices={selectedServices}
          onRemoveService={handleRemoveService}
          onClearServices={handleClearServices}
          onOpenAccount={() => setAccountModalOpen(true)}
        />
      </main>

      <Footer />
      <FloatingCartBar selectedServices={selectedServices} />

      <ClientAccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
      />
    </div>
  );
}
