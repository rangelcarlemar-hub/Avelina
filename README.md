# Chongo · Belleza & Bienestar a Domicilio (MVP)

Aplicación web **Mobile-First** construida con **React + Vite + Tailwind CSS + Lucide React + p5.js + Supabase**, lista para desplegar en **Vercel**.

## 1. Requisitos e Instalación Local

1. Asegúrate de tener **Node.js 18+** instalado.
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Configura tu `ANON_KEY` de Supabase en `.env.local`:
   ```env
   VITE_SUPABASE_URL=https://akhyalexvszyjybguzga.supabase.co
   VITE_SUPABASE_ANON_KEY=tu_anon_key_de_supabase
   VITE_WHATSAPP_NUMBER=584120000000
   ```
4. Ejecuta el servidor local:
   ```bash
   npm run dev
   ```

## 2. Base de Datos y Seguridad en Supabase

1. Abre tu proyecto en [Supabase Dashboard](https://supabase.com/dashboard).
2. Ve a **SQL Editor -> New query**.
3. Copia y pega el contenido completo de [`supabase/schema.sql`](./supabase/schema.sql) y presiona **Run**.
4. Para crear tu primer administrador:
   - Registra un usuario desde la app (botón **Mi Cuenta**).
   - Ejecuta en el SQL Editor:
     ```sql
     UPDATE public.profiles
     SET role = 'admin'
     WHERE id = (SELECT id FROM auth.users WHERE email = 'tu-correo-admin@ejemplo.com');
     ```
   - Luego inicia sesión en `/admin`.

## 3. Despliegue en Vercel

1. Sube este repositorio a GitHub/GitLab/Bitbucket.
2. En **Vercel**, haz clic en **Add New -> Project** e importa el repositorio.
3. Framework Preset: **Vite** (`npm run build`, output `dist`).
4. En **Environment Variables**, agrega:
   - `VITE_SUPABASE_URL` = `https://akhyalexvszyjybguzga.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = *(tu anon key pública de Project Settings -> API)*
   - `VITE_WHATSAPP_NUMBER` = *(tu número con código de país sin `+`)*
5. Haz clic en **Deploy**. El archivo `vercel.json` ya incluye las reescrituras SPA (`/(.*) -> /index.html`) para que `/admin` funcione al recargar.
