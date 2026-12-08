import { CalendarHeart, Lock, Sparkles, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ selectedCount = 0, onOpenAccount }) {
  const { user, profile, isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-palido/60 bg-marfil/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-palido/80 text-sandia shadow-sm transition-transform group-hover:scale-105">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <span className="font-brand block text-2xl leading-none tracking-wide text-carbon">
              Chongo
            </span>
            <span className="block text-[11px] font-medium tracking-wider text-suave uppercase">
              Belleza a Domicilio
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-suave md:flex">
          <a href="#catalogo" className="transition-colors hover:text-sandia">
            Servicios
          </a>
          <a href="#como-funciona" className="transition-colors hover:text-sandia">
            Cómo funciona
          </a>
          <a href="#agendar" className="transition-colors hover:text-sandia">
            Agendar cita
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAccount}
            className="inline-flex items-center gap-1.5 rounded-full border border-palido bg-white px-3 py-2 text-xs font-semibold text-carbon shadow-sm transition hover:border-sandia hover:text-sandia sm:text-sm"
          >
            <User className="h-4 w-4 text-sandia" />
            <span className="max-w-[96px] truncate">
              {user ? profile?.full_name?.split(' ')[0] || 'Mi Cuenta' : 'Mi Cuenta'}
            </span>
          </button>

          <a
            href="#agendar"
            className="relative inline-flex items-center gap-1.5 rounded-full bg-sandia px-3.5 py-2 text-xs font-semibold text-white shadow-soft transition hover:bg-sandia-hover sm:px-4 sm:text-sm"
          >
            <CalendarHeart className="h-4 w-4" />
            <span className="hidden sm:inline">Agendar</span>
            {selectedCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-sandia">
                {selectedCount}
              </span>
            )}
          </a>

          {isAdmin && (
            <Link
              to="/admin"
              className="hidden items-center gap-1 rounded-full bg-carbon px-3 py-2 text-xs font-semibold text-white transition hover:bg-carbon/90 sm:inline-flex"
              title="Panel Administrativo"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
