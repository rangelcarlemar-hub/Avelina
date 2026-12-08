-- =============================================================================
-- CHONGO · Belleza & Bienestar a Domicilio
-- Script SQL completo para Supabase (Tablas + RLS + Trigger + Seed inicial)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE SCHEMA IF NOT EXISTS private;

-- 1. Tabla: profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'admin')),
  saved_address TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabla: services
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'Cabello & Color',
      'Barbería a Domicilio',
      'Uñas',
      'Bienestar & Cuerpo'
    )
  ),
  description TEXT NOT NULL DEFAULT '',
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  duration_minutes INT NOT NULL CHECK (duration_minutes > 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabla: appointments
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  client_phone TEXT NOT NULL,
  address TEXT NOT NULL,
  reference_point TEXT NOT NULL DEFAULT '',
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  services_selected JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
  special_requirements TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'confirmed', 'on_the_way', 'completed', 'cancelled')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices útiles para el dashboard admin y consultas de clientes
CREATE INDEX IF NOT EXISTS idx_appointments_date_status
  ON public.appointments (appointment_date DESC, status);
CREATE INDEX IF NOT EXISTS idx_appointments_client_id
  ON public.appointments (client_id);
CREATE INDEX IF NOT EXISTS idx_services_active_category
  ON public.services (is_active, category);

-- 4. Función auxiliar en esquema privado (no expuesta a PostgREST)
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (select auth.uid()) IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.profiles
      WHERE id = (select auth.uid())
        AND role = 'admin'
    );
$$;

REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;
REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;

-- 5. Trigger para crear perfil automáticamente al registrarse en auth.users
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS TRIGGER
LANGUAGE PLPGSQL
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role, saved_address)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    'client',
    COALESCE(NEW.raw_user_meta_data->>'saved_address', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION private.handle_new_user();

-- 6. Permisos de Data API y Row Level Security (RLS)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.services TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.services TO authenticated;
GRANT INSERT ON public.appointments TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.appointments TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- POLICIES: profiles
DROP POLICY IF EXISTS "Users can view own profile or admin all" ON public.profiles;
CREATE POLICY "Users can view own profile or admin all"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id OR private.is_admin());

DROP POLICY IF EXISTS "Users can insert own profile as client" ON public.profiles;
CREATE POLICY "Users can insert own profile as client"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id AND role = 'client');

DROP POLICY IF EXISTS "Users can update own profile without escalating role" ON public.profiles;
CREATE POLICY "Users can update own profile without escalating role"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id OR private.is_admin())
  WITH CHECK (
    private.is_admin()
    OR ((select auth.uid()) = id AND role = 'client')
  );

-- POLICIES: services
DROP POLICY IF EXISTS "Public can read active services" ON public.services;
CREATE POLICY "Public can read active services"
  ON public.services
  FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE OR private.is_admin());

DROP POLICY IF EXISTS "Admins can insert services" ON public.services;
CREATE POLICY "Admins can insert services"
  ON public.services
  FOR INSERT
  TO authenticated
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admins can update services" ON public.services;
CREATE POLICY "Admins can update services"
  ON public.services
  FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admins can delete services" ON public.services;
CREATE POLICY "Admins can delete services"
  ON public.services
  FOR DELETE
  TO authenticated
  USING (private.is_admin());

-- POLICIES: appointments
DROP POLICY IF EXISTS "Anyone can create appointments" ON public.appointments;
CREATE POLICY "Anyone can create appointments"
  ON public.appointments
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    (client_id IS NULL OR client_id = (select auth.uid()))
    AND status = 'pending'
  );

DROP POLICY IF EXISTS "Owners and admins can read appointments" ON public.appointments;
CREATE POLICY "Owners and admins can read appointments"
  ON public.appointments
  FOR SELECT
  TO authenticated
  USING (
    private.is_admin()
    OR (client_id IS NOT NULL AND client_id = (select auth.uid()))
  );

DROP POLICY IF EXISTS "Admins can update appointments" ON public.appointments;
CREATE POLICY "Admins can update appointments"
  ON public.appointments
  FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admins can delete appointments" ON public.appointments;
CREATE POLICY "Admins can delete appointments"
  ON public.appointments
  FOR DELETE
  TO authenticated
  USING (private.is_admin());

-- =============================================================================
-- 7. SEED INICIAL DE SERVICIOS (100% A DOMICILIO)
-- =============================================================================

INSERT INTO public.services (name, category, description, price, duration_minutes, is_active)
SELECT v.name, v.category, v.description, v.price, v.duration_minutes, v.is_active
FROM (
  VALUES
    ('Secado & Brushing Boutique', 'Cabello & Color', 'Termoprotección y secado moldeado con volumen natural o acabado liso sedoso en tu hogar.', 20.00, 45, TRUE),
    ('Planchado de Seda', 'Cabello & Color', 'Alisado profesional con plancha de titanio, sérum anti-frizz y sellado de puntas.', 22.00, 45, TRUE),
    ('Mechas / Balayage a Domicilio', 'Cabello & Color', 'Iluminación personalizada con protección capilar, matiz y secado final sin salir de casa.', 85.00, 150, TRUE),
    ('Cambio de Color Completo', 'Cabello & Color', 'Coloración uniforme de raíz a puntas con diagnóstico previo y mascarilla hidratante.', 60.00, 120, TRUE),
    ('Peluquería General (Corte & Estilo)', 'Cabello & Color', 'Corte personalizado según tu tipo de rostro, asesoría de imagen y peinado final.', 28.00, 60, TRUE),
    ('Corte Clásico o Moderno (Barbería)', 'Barbería a Domicilio', 'Fade, tijera o corte ejecutivo con terminaciones a navaja y estilizado en casa.', 18.00, 45, TRUE),
    ('Arreglo y Perfilado de Barba', 'Barbería a Domicilio', 'Diseño de contornos, rebaje uniforme, aceites hidratantes y bálsamo calmante.', 15.00, 30, TRUE),
    ('Ritual de Toalla Caliente', 'Barbería a Domicilio', 'Combo premium de corte + barba con compresas calientes aromáticas y loción tónica.', 32.00, 75, TRUE),
    ('Manicura Tradicional', 'Uñas', 'Limpieza de cutícula, limado anatómico, hidratación de manos y esmaltado tradicional.', 15.00, 45, TRUE),
    ('Manicura Semipermanente', 'Uñas', 'Preparación completa de uña natural, esmaltado en gel UV de larga duración y aceite nutritivo.', 24.00, 60, TRUE),
    ('Pedicura Tradicional Spa', 'Uñas', 'Cuidado completo de uñas y durezas, exfoliación suave, masaje breve y esmalte clásico.', 20.00, 50, TRUE),
    ('Pedicura Semipermanente', 'Uñas', 'Pedicura spa completa con esmaltado en gel resistente y acabado brillante impecable.', 28.00, 65, TRUE),
    ('Masaje Relajante Aromático', 'Bienestar & Cuerpo', 'Camilla portátil en tu hogar, aceites esenciales tibios y maniobras suaves anti-estrés.', 45.00, 60, TRUE),
    ('Masaje Descontracturante Profundo', 'Bienestar & Cuerpo', 'Enfocado en cuello, espalda y zona lumbar para liberar nudos y tensión muscular.', 52.00, 60, TRUE),
    ('Depilación con Cera Facial', 'Bienestar & Cuerpo', 'Diseño de cejas, bozo y mentón con cera tibia suave para piel sensible y gel calmante.', 16.00, 30, TRUE),
    ('Depilación con Cera Corporal', 'Bienestar & Cuerpo', 'Piernas completas, axilas o bikini con cera hipoalergénica e hidratación post-depilatoria.', 38.00, 60, TRUE)
) AS v(name, category, description, price, duration_minutes, is_active)
WHERE NOT EXISTS (
  SELECT 1 FROM public.services s WHERE s.name = v.name
);
