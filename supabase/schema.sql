-- ============================================================================
-- EcoDohmi 1.0 (El Alto, Bolivia) — Esquema PostgreSQL / Supabase Free
-- 100% Idempotente · Pago Único QR directo a la Casera (0% comisión)
-- Envío sin emisiones (moto eléctrica / bici) + Recoger en tienda (Bs 0)
-- Doble PIN operativo · Cero deudas semanales · Mini-academia · Puntos Dohmi
-- ============================================================================

-- 1. TABLA: zones (Matriz base de zonas de El Alto, sincronizada con zonesElAlto.ts)
CREATE TABLE IF NOT EXISTS public.zones (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  district TEXT NOT NULL,
  sector TEXT NOT NULL CHECK (sector IN ('centro', 'norte', 'sur', 'oeste')),
  same_zone_fee_bs NUMERIC(6, 2) NOT NULL DEFAULT 9 CHECK (same_zone_fee_bs >= 0),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migración no destructiva para bases existentes
ALTER TABLE public.zones
  DROP CONSTRAINT IF EXISTS zones_same_zone_fee_bs_check;
ALTER TABLE public.zones
  ADD CONSTRAINT zones_same_zone_fee_bs_check CHECK (same_zone_fee_bs >= 0);

-- 2. TABLA: users (Vecinos, Caseras y Eco-Riders — sin custodia ni cuentas monetarias)
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('buyer', 'merchant', 'rider')),
  name TEXT NOT NULL,
  slug TEXT UNIQUE,
  store_name TEXT,
  store_description TEXT NOT NULL DEFAULT '',
  zone_id TEXT REFERENCES public.zones(id) ON DELETE SET NULL,
  address TEXT NOT NULL DEFAULT '',
  delivery_address TEXT NOT NULL DEFAULT '',
  schedule TEXT NOT NULL DEFAULT '',
  avatar_url TEXT NOT NULL DEFAULT '',
  personal_qr_url TEXT NOT NULL DEFAULT '',
  profile_completed BOOLEAN NOT NULL DEFAULT FALSE,
  phone TEXT UNIQUE,
  password_pin TEXT,
  email TEXT,
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  digital_kit_paid BOOLEAN NOT NULL DEFAULT FALSE,
  digital_kit_amount_bs NUMERIC(8, 2) NOT NULL DEFAULT 0 CHECK (digital_kit_amount_bs >= 0),
  digital_kit_paid_at TIMESTAMPTZ,
  is_certified_casera BOOLEAN NOT NULL DEFAULT FALSE,
  completed_orders_count INTEGER NOT NULL DEFAULT 0 CHECK (completed_orders_count >= 0),
  ci_number TEXT NOT NULL DEFAULT '',
  vehicle_type TEXT NOT NULL DEFAULT 'moto_electrica' CHECK (vehicle_type IN ('bicicleta', 'moto_electrica', 'pie')),
  selfie_url TEXT NOT NULL DEFAULT '',
  ci_photo_url TEXT NOT NULL DEFAULT '',
  rider_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN NOT NULL DEFAULT FALSE;

-- 3. TABLA: products (Catálogo de comida y abarrotes en Bs, 0% comisión)
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  seller_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  seller_slug TEXT,
  seller_name TEXT NOT NULL,
  seller_phone TEXT,
  seller_avatar_url TEXT NOT NULL DEFAULT '',
  seller_zone_id TEXT REFERENCES public.zones(id) ON DELETE SET NULL,
  seller_address TEXT NOT NULL DEFAULT '',
  seller_schedule TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Comida' CHECK (
    category IN ('Comida', 'Panadería', 'Abarrotes', 'Frescos', 'Servicios')
  ),
  price_bs NUMERIC(10, 2) NOT NULL CHECK (price_bs > 0),
  image_url TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TABLA: orders (Envío sin emisiones y Recoger en tienda con Doble PIN)
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  order_code TEXT UNIQUE NOT NULL,
  order_type TEXT NOT NULL DEFAULT 'store_order' CHECK (
    order_type IN ('store_order', 'mandado_libre')
  ),
  product_id TEXT REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  special_notes TEXT NOT NULL DEFAULT '',
  seller_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  seller_name TEXT NOT NULL DEFAULT '',
  seller_phone TEXT,
  buyer_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_phone TEXT,
  fulfillment_type TEXT NOT NULL DEFAULT 'delivery' CHECK (
    fulfillment_type IN ('delivery', 'pickup')
  ),
  origin_zone_id TEXT REFERENCES public.zones(id) ON DELETE SET NULL,
  destination_zone_id TEXT REFERENCES public.zones(id) ON DELETE SET NULL,
  pickup_address TEXT NOT NULL DEFAULT '',
  delivery_address TEXT NOT NULL DEFAULT '',
  reference_cap_bs NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (reference_cap_bs >= 0),
  product_subtotal_bs NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (product_subtotal_bs >= 0),
  delivery_fee_bs NUMERIC(8, 2) NOT NULL DEFAULT 0 CHECK (delivery_fee_bs >= 0),
  payment_method TEXT NOT NULL DEFAULT 'casera_qr_direct' CHECK (
    payment_method IN ('cash_direct', 'casera_qr_direct')
  ),
  pickup_pin TEXT NOT NULL CHECK (pickup_pin ~ '^\d{4}$'),
  delivery_pin TEXT NOT NULL CHECK (delivery_pin ~ '^\d{4}$'),
  pickup_pin_verified_at TIMESTAMPTZ,
  delivery_pin_verified_at TIMESTAMPTZ,
  rider_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  rider_name TEXT,
  rider_phone TEXT,
  vehicle_type TEXT NOT NULL DEFAULT 'moto_electrica',
  status TEXT NOT NULL DEFAULT 'pending_pickup' CHECK (
    status IN ('pending_pickup', 'in_transit', 'delivered', 'cancelled')
  ),
  whatsapp_dispatched_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migración mínima no destructiva para bases existentes
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS fulfillment_type TEXT NOT NULL DEFAULT 'delivery'
  CHECK (fulfillment_type IN ('delivery', 'pickup'));

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS is_solidarity_meal BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS solidarity_extra_bs NUMERIC(8, 2) NOT NULL DEFAULT 0
  CHECK (solidarity_extra_bs >= 0);

-- 5. TABLA: partner_applications (Pre-registro y agenda de visita para Padrinos de Caseras y Eco-Riders)
CREATE TABLE IF NOT EXISTS public.partner_applications (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  application_role TEXT NOT NULL CHECK (application_role IN ('rider', 'padrino')),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  ci_number TEXT NOT NULL,
  zone_id TEXT REFERENCES public.zones(id) ON DELETE SET NULL,
  vehicle_type TEXT CHECK (vehicle_type IN ('bicicleta', 'moto_electrica', 'pie')),
  visit_date TEXT NOT NULL,
  visit_slot TEXT NOT NULL,
  bonus_scheme_summary TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending_visit' CHECK (
    status IN ('pending_visit', 'approved', 'rejected')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_partner_applications_role_status
  ON public.partner_applications(application_role, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_partner_applications_user
  ON public.partner_applications(user_id, created_at DESC);

ALTER TABLE public.partner_applications ENABLE ROW LEVEL SECURITY;

-- 5. TABLA: academy_progress (Progreso en "Aprende y Vende Más" — 4 cápsulas 3G)
CREATE TABLE IF NOT EXISTS public.academy_progress (
  id TEXT PRIMARY KEY,
  merchant_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  capsule_id TEXT NOT NULL CHECK (
    capsule_id IN (
      'foto-luz-natural',
      'empaque-bici',
      'verificar-qr',
      'estados-whatsapp'
    )
  ),
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT academy_progress_merchant_capsule_unique UNIQUE (merchant_id, capsule_id)
);

-- 6. TABLA: loyalty_stamps ("Puntos Dohmi" — contador entero cerrado, sin valor en Bs, no transferible)
CREATE TABLE IF NOT EXISTS public.loyalty_stamps (
  user_id TEXT PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  completed_deliveries_points INTEGER NOT NULL DEFAULT 0 CHECK (completed_deliveries_points >= 0),
  last_order_id TEXT REFERENCES public.orders(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. ÍNDICES OPERATIVOS
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_users_phone ON public.users(phone);
CREATE INDEX IF NOT EXISTS idx_users_slug ON public.users(slug);
CREATE INDEX IF NOT EXISTS idx_users_zone_id ON public.users(zone_id);
CREATE INDEX IF NOT EXISTS idx_products_seller_id ON public.products(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_seller_slug ON public.products(seller_slug);
CREATE INDEX IF NOT EXISTS idx_products_active_created ON public.products(active, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_seller_created ON public.orders(seller_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_buyer_created ON public.orders(buyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_rider_status ON public.orders(rider_id, status);
CREATE INDEX IF NOT EXISTS idx_orders_fulfillment_status ON public.orders(fulfillment_type, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_academy_progress_merchant ON public.academy_progress(merchant_id);

-- 8. SEED IDEMPOTENTE: Zonas principales de El Alto (tarifa misma zona Bs 9)
INSERT INTO public.zones (id, name, district, sector, same_zone_fee_bs)
VALUES
  ('ciudad-satelite', 'Ciudad Satélite', 'Distrito 1', 'centro', 9),
  ('plan-405-482', 'Plan 405 / Plan 482', 'Distrito 1', 'centro', 9),
  ('villa-dolores-ceja', 'Villa Dolores / La Ceja', 'Distrito 1', 'centro', 9),
  ('villa-exaltacion', 'Villa Exaltación', 'Distrito 1', 'centro', 9),
  ('villa-adela', 'Villa Adela', 'Distrito 3', 'oeste', 9),
  ('el-kenko', 'El Kenko', 'Distrito 2', 'sur', 9),
  ('16-de-julio', '16 de Julio', 'Distrito 6', 'norte', 9),
  ('alto-lima', 'Alto Lima', 'Distrito 6', 'norte', 9),
  ('villa-tunari', 'Villa Tunari', 'Distrito 4', 'norte', 9),
  ('rio-seco', 'Río Seco', 'Distrito 4', 'norte', 9),
  ('senkata', 'Senkata', 'Distrito 8', 'sur', 9),
  ('ventilla', 'Ventilla', 'Distrito 8', 'sur', 9)
ON CONFLICT (id) DO UPDATE SET same_zone_fee_bs = EXCLUDED.same_zone_fee_bs;

-- 9. SEED IDEMPOTENTE: Cuentas demo ficticias
INSERT INTO public.users (
  id, role, name, slug, store_name, store_description, zone_id, address,
  delivery_address, schedule, profile_completed, phone, password_pin,
  is_open, digital_kit_paid, is_certified_casera, vehicle_type, rider_verified, ci_number
)
VALUES
  (
    'usr-demo-vecino-01', 'buyer', 'Mateo Quispe (Demo)', NULL, NULL, '',
    'ciudad-satelite', 'Ciudad Satélite, Plan 405, Calle 3 #118, El Alto',
    'Ciudad Satélite, Plan 405, Calle 3 #118, El Alto', '',
    TRUE, '+59160000001', '1234', TRUE, FALSE, FALSE, 'moto_electrica', FALSE, ''
  ),
  (
    'mer-demo-casera-01', 'merchant', 'Doña Rosa Mamani (Demo)', 'dona-rosa-satelite',
    'Cocina de Doña Rosa',
    'Almuerzos caseros, api con pastel y abarrotes frescos en Ciudad Satélite (0% comisión).',
    'ciudad-satelite', 'Ciudad Satélite, Av. Alfredo Sanjinés #42, El Alto',
    '', 'Lun-Dom 07:30-19:30',
    TRUE, '+59170000002', '2468', TRUE, TRUE, FALSE, 'moto_electrica', FALSE, ''
  ),
  (
    'rid-demo-rider-01', 'rider', 'Lucas Condori (Demo)', NULL, NULL,
    'Eco-Rider en movilidad sin emisiones (moto eléctrica y bicicleta) en El Alto',
    'villa-dolores-ceja', 'Villa Dolores, Calle 4 #50, El Alto',
    'Villa Dolores, Calle 4 #50, El Alto', 'Lun-Dom 08:00-20:00',
    TRUE, '+59170000003', '4321', TRUE, FALSE, FALSE, 'moto_electrica', TRUE, 'DEMO-EA-001'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.loyalty_stamps (user_id, completed_deliveries_points)
VALUES ('usr-demo-vecino-01', 3)
ON CONFLICT (user_id) DO NOTHING;

-- 10. SUPABASE STORAGE BUCKETS Y POLÍTICAS
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('avatars', 'avatars', TRUE),
  ('product-images', 'product-images', TRUE),
  ('casera-qr', 'casera-qr', TRUE)
ON CONFLICT (id) DO UPDATE SET public = TRUE;

INSERT INTO storage.buckets (id, name, public)
VALUES ('rider-verifications', 'rider-verifications', FALSE)
ON CONFLICT (id) DO UPDATE SET public = FALSE;

DROP POLICY IF EXISTS "EcoDohmi Public Read Storage" ON storage.objects;
CREATE POLICY "EcoDohmi Public Read Storage"
ON storage.objects FOR SELECT
USING (bucket_id IN ('avatars', 'product-images', 'casera-qr'));

DROP POLICY IF EXISTS "EcoDohmi Upload Storage" ON storage.objects;
CREATE POLICY "EcoDohmi Upload Storage"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id IN ('avatars', 'product-images', 'casera-qr'));

DROP POLICY IF EXISTS "EcoDohmi Update Storage" ON storage.objects;
CREATE POLICY "EcoDohmi Update Storage"
ON storage.objects FOR UPDATE
USING (bucket_id IN ('avatars', 'product-images', 'casera-qr'));

DROP POLICY IF EXISTS "EcoDohmi Delete Storage" ON storage.objects;
CREATE POLICY "EcoDohmi Delete Storage"
ON storage.objects FOR DELETE
USING (bucket_id IN ('avatars', 'product-images', 'casera-qr'));

-- 11. SEGURIDAD RLS
ALTER TABLE public.zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_stamps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "EcoDohmi Public Read Zones" ON public.zones;
CREATE POLICY "EcoDohmi Public Read Zones"
ON public.zones FOR SELECT
USING (active = TRUE);

DROP POLICY IF EXISTS "EcoDohmi Public Read Active Products" ON public.products;
CREATE POLICY "EcoDohmi Public Read Active Products"
ON public.products FOR SELECT
USING (active = TRUE);

NOTIFY pgrst, 'reload schema';
