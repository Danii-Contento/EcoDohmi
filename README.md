# EcoDohmi 1.0

Plataforma web PWA ultraligera de comercio barrial y ultima milla para El Alto, Bolivia.

## Caracteristicas principales

- **0% comision sobre ventas:** Las Caseras publican sus productos con el precio exacto de su puesto.
- **Pago unico QR directo a la Casera:** El vecino paga directamente al QR personal de la Casera, sin retenciones ni intermediacion de fondos.
- **Dos modalidades de entrega (`fulfillment_type`):**
  - **Envio sin emisiones (moto electrica o bicicleta):** Tarifa calculada localmente por zona en El Alto (`app/lib/zonesElAlto.ts`: Bs 9 misma zona, Bs 11 zona contigua, Bs 12 cruce interzonal). La Casera entrega esa tarifa al Eco-Rider al momento de recoger el pedido.
  - **Recoger en tienda:** Costo de envio Bs 0 para retirar sin hacer fila.
- **Seguridad con Doble PIN:** Validacion de PIN de retiro en tienda y PIN de entrega al vecino.
- **Modo Megas 3G:** Compresion de imagenes en el navegador a WebP <= 40 KB (`app/lib/imageCompressor.ts`) e iconos SVG ligeros.
- **Vitrina compartible y Academia:** Tienda por casera (`?casera=[slug]`), boton para compartir por WhatsApp y capsulas de lectura rapida.

## Stack tecnologico

- Next.js 14 (App Router + Route Handlers)
- React 18 + Tailwind CSS 3 + `lucide-react`
- Supabase Free (PostgreSQL + Storage)
- Vercel Free

## Puesta en marcha local

1. Copia `.env.example` a `.env.local` y completa tus credenciales publicas y de servidor de Supabase (nunca subas `.env.local` ni llaves reales al repositorio):
   `Copy-Item .env.example .env.local`
2. Ejecuta `supabase/schema.sql` en el SQL Editor de tu proyecto Supabase.
3. Instala dependencias y ejecuta en desarrollo o produccion:
   `npm install`
   `npm run dev`
4. Verificacion de tipos y compilacion:
   `npm run typecheck`
   `npm run build`
