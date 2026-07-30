# TuTaller — Product Requirements Document (PRD)

> **Versión**: 0.3
> **Última actualización**: 2025-05-10
> **Origen**: Evolución multi-tenant de TotalnetDetail.com

---

## 1. Visión del Producto

**TuTaller** es una plataforma multi-tenant de gestión de reservas para talleres mecánicos y centros de servicios de automoción. Cada taller opera de forma independiente con su propio catálogo, calendario, clientes y panel de administración, mientras que la plataforma ofrece un punto de entrada unificado: un **buscador público de talleres** que da visibilidad a todos los negocios registrados.

### 1.1 Propuesta de valor

| Actor | Valor |
|-------|-------|
| **Cliente final** | Encuentra talleres cercanos, compara servicios y reserva online en segundos. |
| **Taller (tenant)** | Obtiene un sistema de reservas profesional sin desarrollar nada, más visibilidad vía el buscador. |
| **Taller no asociado** | Aparece listado en el buscador (visibilidad básica gratuita), incentivando que contacte para asociarse. |
| **Plataforma (TuTaller)** | Monetización SaaS por niveles (planes de suscripción para talleres). El buscador actúa como embudo de captación. |

### 1.2 Relación con landing pages externas

Cada taller puede tener sus propias landing pages (dominio propio, redes sociales, etc.). Estas páginas **no forman parte de TuTaller** pero redirigen a la plataforma para completar reservas. TuTaller expone URLs únicas por taller (e.g. `tutaller.com/t/{slug}/reservar`) que actúan como destino de esas campañas.

---

## 2. Usuarios y Roles

### 2.1 Roles del sistema

| Rol | Descripción |
|-----|-------------|
| **Super Admin** | Administrador de la plataforma TuTaller. Gestiona talleres, planes de plataforma, configuración global. |
| **Taller Admin** | Dueño o gestor de un taller. Gestiona su catálogo, calendario, citas, clientes y facturación. |
| **Taller Staff** *(futuro)* | Empleado del taller con permisos limitados (ver citas, marcar completadas). |
| **Cliente registrado** | Usuario final con cuenta. Historial de reservas, vehículos guardados, suscripciones. |
| **Invitado (Guest)** | Reserva sin cuenta. Solo proporciona datos de contacto y vehículo. |

### 2.2 Contexto de tenant

Toda operación dentro de la plataforma se ejecuta en el **contexto de un taller (tenant)**. Un usuario puede ser cliente en múltiples talleres. Un Taller Admin solo ve datos de su propio taller.

---

## 3. Arquitectura de Alto Nivel

### 3.1 Modelo de tenancy

```
Plataforma (TuTaller)
├── Taller A (tenant)
│   ├── Catálogo de servicios
│   ├── Calendario / slots
│   ├── Citas
│   ├── Clientes
│   ├── Suscripciones
│   └── Facturación
├── Taller B (tenant)
│   └── ...
└── Buscador público
```

**Estrategia de aislamiento**: Los datos de cada taller se aíslan por `tenantId` (ID del taller) en la base de datos. Todas las queries filtran por `tenantId`.

### 3.2 Stack técnico

| Capa | Tecnología | Justificación |
|------|------------|---------------|
| **Frontend** | Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui | Heredado de TotalnetDetail. SSR/ISR para SEO. |
| **Backend API** | Next.js API Routes + Supabase Edge Functions | API independiente para lógica de negocio, webhooks y operaciones server-side. |
| **Base de datos** | Supabase (PostgreSQL) | SQL relacional, JOINs, RLS nativo, full-text search, extensiones (PostGIS para geo). |
| **Autenticación** | Supabase Auth | Email/contraseña, Google, Magic Link. JWT nativo, integración directa con RLS. |
| **Pagos** | Stripe Connect (Express) | Modelo marketplace. Split automático plataforma/taller. Un solo webhook. |
| **Emails** | Resend | Templates personalizables por taller. |
| **Hosting** | Vercel | Deploy automático, Edge Network, preview deploys, integración nativa con Next.js. |
| **Analítica** | Google Analytics 4 | Eventos por tenant. |
| **Almacenamiento** | Supabase Storage | Imágenes de catálogo, logos de talleres. Buckets por tenant. |

### 3.3 Arquitectura backend

La aplicación se estructura en **tres capas**:

```
┌─────────────────────────────────────────────────────┐
│  FRONTEND (Next.js en Vercel)                       │
│  - SSR/ISR para páginas públicas (SEO)              │
│  - CSR para paneles de admin                        │
│  - Supabase Client SDK (auth + realtime)            │
└──────────────────┬──────────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────────┐
│  API LAYER                                          │
│  ┌────────────────────┐  ┌────────────────────────┐ │
│  │ Next.js API Routes │  │ Supabase Edge Functions │ │
│  │ (webhooks, Stripe, │  │ (background jobs,      │ │
│  │  server actions)   │  │  email triggers,       │ │
│  │                    │  │  scheduled tasks)      │ │
│  └────────┬───────────┘  └──────────┬─────────────┘ │
└───────────┼─────────────────────────┼───────────────┘
            │                         │
┌───────────▼─────────────────────────▼───────────────┐
│  DATA LAYER (Supabase)                              │
│  - PostgreSQL con Row Level Security (RLS)          │
│  - Supabase Auth (JWT → RLS policies)               │
│  - Supabase Storage (imágenes por tenant)           │
│  - Realtime subscriptions (citas en tiempo real)    │
└─────────────────────────────────────────────────────┘
```

**¿Por qué un backend API independiente?**
- Los webhooks de Stripe necesitan un endpoint estable y server-side.
- La lógica de negocio compleja (crear cita → verificar disponibilidad → reservar slot → crear pago → enviar email) debe ejecutarse en servidor para garantizar consistencia.
- Las Edge Functions permiten jobs asíncronos (recordatorios, limpieza de slots expirados) sin bloquear la UX.
- Separar la lógica de negocio del frontend permite en el futuro exponer una API para apps móviles o integraciones.

### 3.4 Seguridad con Row Level Security (RLS)

PostgreSQL RLS es la pieza clave del multi-tenancy. Cada tabla con datos de tenant tiene una policy:

```sql
-- Ejemplo: solo ver citas del propio taller
CREATE POLICY tenant_isolation ON appointments
  USING (tenant_id = (SELECT current_tenant_id()));
```

El `tenant_id` se resuelve desde el JWT del usuario autenticado, lo que hace que **el aislamiento sea imposible de bypasear** incluso si hay un bug en la aplicación.

### 3.5 Estructura de URLs

| Ruta | Descripción |
|------|-------------|
| `/` | Home — Buscador de talleres |
| `/buscar` | Resultados de búsqueda con filtros |
| `/t/{slug}` | Perfil público del taller |
| `/t/{slug}/servicios` | Catálogo de servicios del taller |
| `/t/{slug}/reservar` | Flujo de reserva del taller |
| `/login` | Autenticación |
| `/perfil` | Perfil del cliente (cross-tenant) |
| `/admin` | Panel de admin del taller (scoped al tenant del usuario) |
| `/superadmin` | Panel del super admin de la plataforma |

---

## 4. Funcionalidades — MVP (v1.0)

### 4.1 Buscador Público de Talleres

La página principal de TuTaller. Permite a los clientes descubrir talleres.

- **Búsqueda por texto**: Nombre del taller, tipo de servicio.
- **Filtros**: Ubicación/zona, categoría de servicios, valoración.
- **Tarjetas de resultado**: Nombre, dirección, valoración media, servicios destacados, foto.
- **Talleres no asociados**: El buscador también muestra talleres que **no están suscritos** a la plataforma. Estos aparecen con información básica (nombre, dirección, descripción) pero **sin funcionalidades de reserva**. Su ficha incluye un CTA "¿Es tu taller? Únete a TuTaller" para captar nuevos clientes B2B.
- **Geolocalización** *(opcional MVP)*: "Talleres cerca de ti".
- **SEO**: Cada taller tiene su propia URL indexable (`/t/{slug}`).

### 4.2 Perfil Público del Taller

Página pública de cada taller visible a cualquier visitante.

#### Taller asociado (suscrito a TuTaller)
- **Información completa**: Nombre, logo, dirección, teléfono, horario, descripción, fotos.
- **Catálogo de servicios**: Lista de servicios con precios.
- **CTA principal**: Botón "Reservar cita" que lleva al flujo de reserva.
- **Valoraciones y reseñas** *(post-MVP)*.

#### Taller no asociado (listado)
- **Información básica**: Nombre, dirección, descripción breve.
- **Sin catálogo ni reserva**: No tiene funcionalidades activas.
- **CTA de captación**: "¿Es tu taller? Gestiona tus reservas online con TuTaller" → formulario de contacto / onboarding.

### 4.3 Reserva de Citas (por Taller)

Flujo heredado de TotalnetDetail, contextualizado por tenant.

#### 4.3.1 Reserva como Invitado (Guest Booking)

1. El cliente navega el catálogo del taller.
2. Añade servicios/extras al carrito.
3. Selecciona fecha y franja horaria disponible.
4. Proporciona datos de contacto (nombre, email, teléfono) y datos del vehículo (matrícula, marca, modelo, color).
5. Confirma la reserva.
6. Recibe email de confirmación.

#### 4.3.2 Reserva como Cliente Registrado

1. El cliente inicia sesión.
2. Selecciona un vehículo guardado o añade uno nuevo.
3. El flujo de carrito y calendario es igual al invitado.
4. La cita se vincula a su perfil (historial cross-tenant).

#### 4.3.3 Reserva con Suscripción

1. El suscriptor selecciona su taller y vehículo.
2. Los servicios base incluidos en su plan se marcan como "incluidos" (coste 0).
3. Puede añadir extras con coste adicional.
4. Confirma sin pago base (ya cubierto por la suscripción).

### 4.4 Catálogo de Servicios (por Taller)

Cada taller gestiona su propio catálogo:

- **Categorías**: Servicios, Extras, Materiales, Paquetes (configurable por taller).
- **Campos por ítem**: Título, descripción, precio, duración estimada, imagen, orden, activo/inactivo.
- **Paquetes**: Agrupaciones de servicios con precio combinado.

### 4.5 Calendario y Disponibilidad (por Taller)

- **Franjas horarias configurables**: Cada taller define sus propios slots y horario.
- **Capacidad por slot**: Número de citas simultáneas configurable.
- **Vista de disponibilidad**: Calendario interactivo para el cliente.
- **Bloqueo de slots**: El admin puede bloquear días/horas manualmente.

### 4.6 Panel de Administración del Taller

Acceso para usuarios con rol `taller_admin` asociado a un `tenantId`.

| Sección | Funcionalidad |
|---------|---------------|
| **📅 Citas** | Ver, filtrar, cambiar estado (pending → confirmed → completed / cancelled). Creación manual. Vista detallada con carrito, datos del cliente/invitado. |
| **📦 Catálogo** | CRUD de servicios, extras, materiales y paquetes. Gestión de precios, orden y visibilidad. |
| **👥 Clientes** | Lista de clientes que han reservado, historial de citas. |
| **💳 Suscripciones** | Gestión de planes del taller. Ver suscriptores activos y estados de pago. |
| **🧾 Facturación** | Generación y gestión de facturas vinculadas a citas. |
| **⚙️ Configuración** | Datos del taller (nombre, dirección, logo, horario), capacidad de calendario, emails de notificación. |

### 4.7 Panel de Super Admin (Plataforma)

Acceso exclusivo para el equipo de TuTaller.

| Sección | Funcionalidad |
|---------|---------------|
| **🏢 Talleres** | Alta, baja, edición de talleres asociados y no asociados. Ver métricas por taller. |
| **📊 Dashboard** | KPIs globales: nº talleres activos, reservas totales, MRR, churn, conversión listado→asociado. |
| **💰 Planes SaaS** | Gestión de niveles de suscripción de la plataforma (lo que paga el taller por usar TuTaller). |
| **👤 Usuarios** | Gestión global de usuarios y roles. |
| **📋 Talleres listados** | Gestión del directorio de talleres no asociados. Alta masiva, seguimiento de contacto. |

### 4.8 Autenticación y Autorización

- **Supabase Auth**: Email/contraseña, Google Sign-In, Magic Link.
- **JWT con claims custom**: El rol del usuario y su `tenant_id` activo se inyectan en el JWT como custom claims.
- **Roles en tabla `profiles`**: `superadmin`, `taller_admin`, `staff`, `customer`.
- **Relación usuario–taller**: Tabla `tenant_members` con foreign keys a `tenants` y `profiles`.
- **Middleware Next.js**: Verifica sesión Supabase, extrae tenant context del JWT, redirige si no autorizado.
- **RLS en Postgres**: Toda query hereda el contexto de auth automáticamente. El admin de un taller nunca puede ver datos de otro taller, incluso con un bug en el frontend.

### 4.9 Pagos (Stripe Connect Express)

Modelo marketplace donde TuTaller es la plataforma y cada taller es una "connected account".

#### Flujo de onboarding del taller
1. El taller se registra en TuTaller.
2. TuTaller crea una Stripe Connected Account (Express) vía API.
3. El taller completa el onboarding de Stripe (KYC, datos bancarios) sin salir de TuTaller.
4. Una vez verificado, el taller puede recibir pagos.

#### Flujo de pago por reserva
1. El cliente confirma la reserva.
2. TuTaller crea un Payment Intent con `transfer_data` hacia la connected account del taller.
3. Stripe cobra al cliente y divide automáticamente: **comisión para TuTaller** + **resto para el taller**.
4. El webhook de Stripe notifica a TuTaller → se actualiza la cita a `paid`.

#### Estructura de pagos
- **Pagos por reserva**: Stripe Checkout con `application_fee_amount` (comisión plataforma).
- **Suscripciones de clientes**: Stripe Billing a través de la connected account del taller.
- **Suscripciones de plataforma**: Stripe Billing directo (lo que el taller paga a TuTaller por el SaaS).
- **Webhooks**: Endpoint único `/api/webhooks/stripe` que rutea por `tenant_id` usando metadata del Payment Intent.
- **Dashboard del taller**: Stripe Express Dashboard embebido para que el taller vea sus ingresos.

### 4.10 Notificaciones por Email

- **Al cliente**: Confirmación de reserva, recordatorio, cambio de estado.
- **Al taller admin**: Nueva reserva, cancelación.
- **Templates**: Personalizables por taller (logo, colores, nombre).

---

## 5. Modelo de Datos (PostgreSQL / Supabase)

### 5.1 Diagrama de tablas principales

```sql
-- =============================================
-- PLATAFORMA
-- =============================================

CREATE TABLE tenants (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  slug          TEXT UNIQUE NOT NULL,
  description   TEXT,
  address       TEXT,
  city          TEXT,
  province      TEXT,
  postal_code   TEXT,
  phone         TEXT,
  email         TEXT,
  logo_url      TEXT,
  cover_url     TEXT,
  latitude      DECIMAL(10, 7),
  longitude     DECIMAL(10, 7),
  stripe_account_id TEXT,          -- Stripe Connected Account ID
  plan          TEXT CHECK (plan IN ('listed', 'starter', 'professional', 'enterprise')) DEFAULT 'listed',
  is_active     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id),
  display_name  TEXT,
  email         TEXT NOT NULL,
  phone         TEXT,
  avatar_url    TEXT,
  role          TEXT CHECK (role IN ('superadmin', 'customer')) DEFAULT 'customer',
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE tenant_members (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role          TEXT CHECK (role IN ('admin', 'staff')) NOT NULL,
  joined_at     TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, user_id)
);

-- =============================================
-- CATÁLOGO (por taller)
-- =============================================

CREATE TABLE catalog_items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  description   TEXT,
  price         DECIMAL(10, 2) NOT NULL,
  category      TEXT CHECK (category IN ('service', 'extra', 'material', 'package')) NOT NULL,
  duration      INTEGER,                -- minutos
  image_url     TEXT,
  slug          TEXT NOT NULL,
  sort_order    INTEGER DEFAULT 0,
  is_active     BOOLEAN DEFAULT true,
  meta_description TEXT,
  keywords      TEXT[],
  included_items UUID[],                -- para paquetes
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, slug)
);

-- =============================================
-- RESERVAS
-- =============================================

CREATE TABLE appointments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id         UUID REFERENCES profiles(id),  -- NULL para guests
  booking_type    TEXT CHECK (booking_type IN ('registered', 'guest')) NOT NULL,
  status          TEXT CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')) DEFAULT 'pending',
  date_time       TIMESTAMPTZ NOT NULL,
  slot            TEXT NOT NULL,
  -- Datos del vehículo
  car_id          UUID REFERENCES cars(id),
  car_info        TEXT,                            -- marca modelo color matrícula (snapshot)
  -- Datos de invitado (solo si booking_type = 'guest')
  guest_name      TEXT,
  guest_email     TEXT,
  guest_phone     TEXT,
  -- Pago
  cart_total      DECIMAL(10, 2),
  paid            BOOLEAN DEFAULT false,
  payment_method  TEXT CHECK (payment_method IN ('cash', 'online')),
  payment_intent_id TEXT,
  -- Meta
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE appointment_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id  UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  catalog_item_id UUID REFERENCES catalog_items(id),
  title           TEXT NOT NULL,
  quantity        INTEGER DEFAULT 1,
  unit_price      DECIMAL(10, 2) NOT NULL
);

-- =============================================
-- VEHÍCULOS (del cliente, cross-tenant)
-- =============================================

CREATE TABLE cars (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  license_plate   TEXT NOT NULL,
  brand           TEXT,
  model           TEXT,
  color           TEXT,
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- SUSCRIPCIONES
-- =============================================

CREATE TABLE subscription_types (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name                TEXT NOT NULL,
  description         TEXT,
  html_description    TEXT,
  price               DECIMAL(10, 2) NOT NULL,
  annual_price        DECIMAL(10, 2),
  cleaning_frequency  INTEGER NOT NULL,         -- lavados/mes incluidos
  max_vehicles        INTEGER DEFAULT 1,
  stripe_price_id     TEXT,
  stripe_annual_price_id TEXT,
  is_popular          BOOLEAN DEFAULT false,
  sort_order          INTEGER DEFAULT 0,
  created_at          TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE user_subscriptions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subscription_type_id  UUID NOT NULL REFERENCES subscription_types(id),
  status                TEXT CHECK (status IN ('active', 'cancelled', 'past_due')) NOT NULL,
  stripe_customer_id    TEXT,
  stripe_subscription_id TEXT,
  current_period_start  TIMESTAMPTZ,
  current_period_end    TIMESTAMPTZ,
  created_at            TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- CALENDARIO
-- =============================================

CREATE TABLE calendar_config (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID UNIQUE NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  slot_capacity   INTEGER DEFAULT 2,
  working_hours   JSONB NOT NULL DEFAULT '{"mon":{"start":"09:00","end":"18:00"},"tue":{"start":"09:00","end":"18:00"},"wed":{"start":"09:00","end":"18:00"},"thu":{"start":"09:00","end":"18:00"},"fri":{"start":"09:00","end":"18:00"}}',
  slot_duration   INTEGER DEFAULT 60,             -- minutos
  blocked_dates   DATE[] DEFAULT '{}'
);

-- =============================================
-- FACTURACIÓN
-- =============================================

CREATE TABLE invoices (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  appointment_id  UUID REFERENCES appointments(id),
  invoice_number  TEXT NOT NULL,
  issue_date      DATE NOT NULL,
  client_name     TEXT NOT NULL,
  client_email    TEXT,
  client_address  TEXT,
  subtotal        DECIMAL(10, 2) NOT NULL,
  tax_rate        DECIMAL(5, 2) DEFAULT 21.00,
  tax_amount      DECIMAL(10, 2) NOT NULL,
  total           DECIMAL(10, 2) NOT NULL,
  status          TEXT CHECK (status IN ('draft', 'issued', 'cancelled')) DEFAULT 'draft',
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, invoice_number)
);
```

### 5.2 Índices clave

```sql
CREATE INDEX idx_appointments_tenant_date ON appointments(tenant_id, date_time);
CREATE INDEX idx_catalog_tenant_category ON catalog_items(tenant_id, category) WHERE is_active;
CREATE INDEX idx_tenant_members_user ON tenant_members(user_id);
CREATE INDEX idx_tenants_slug ON tenants(slug);
CREATE INDEX idx_tenants_location ON tenants USING gist (
  ll_to_earth(latitude, longitude)
) WHERE latitude IS NOT NULL;  -- Para búsqueda geográfica
```

### 5.3 Row Level Security (RLS)

Principios implementados como policies de PostgreSQL:

- **Aislamiento de tenant**: Un `admin` solo puede leer/escribir datos donde `tenant_id` coincida con su membership.
- **Lectura pública**: Catálogo e info de tenants activos son legibles por cualquiera (anon).
- **Creación de citas**: Un `customer` o `anon` puede insertar citas en cualquier taller.
- **Super admin**: Bypass completo de RLS usando `service_role` key (solo server-side).
- **Datos de invitados**: Solo visibles para el admin del taller correspondiente.

```sql
-- Ejemplo: Tenant admin solo ve citas de su taller
CREATE POLICY "tenant_admin_appointments" ON appointments
  FOR ALL
  USING (
    tenant_id IN (
      SELECT tenant_id FROM tenant_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Ejemplo: Cualquiera puede leer talleres activos
CREATE POLICY "public_read_tenants" ON tenants
  FOR SELECT
  USING (is_active = true);
```

---

## 6. Funcionalidades Excluidas del MVP

Estas features se consideran para versiones futuras:

| Feature | Versión estimada |
|---------|-----------------|
| **Valoraciones y reseñas** | v1.1 |
| **Blog por taller** | v1.1 |
| **Rol Staff** (permisos limitados) | v1.2 |
| **App móvil nativa** | v2.0 |
| **Chat / mensajería taller–cliente** | v2.0 |
| **Integración con ERPs de talleres** | v2.0 |
| **Programa de fidelización / puntos** | v2.0 |
| **Multi-idioma** | v1.2 |
| **Geolocalización avanzada (mapa)** | v1.1 |
| **Landing pages builder** (para talleres) | v2.0 |

---

## 7. Métricas de Éxito

| Métrica | Objetivo MVP |
|---------|-------------|
| Talleres activos onboarded | 5 |
| Reservas procesadas / mes | 200 |
| Tasa de conversión visitante → reserva | > 10% |
| NPS del taller admin | > 8 |
| Uptime | > 99.5% |

---

## 8. Fases de Desarrollo

### Fase 0 — Fundación
- Inicializar proyecto Next.js 15 + Supabase + Vercel.
- Crear schema PostgreSQL con migraciones (Supabase CLI).
- Implementar RLS policies para multi-tenancy.
- Implementar autenticación con Supabase Auth + roles + tenant context.
- Setup de Stripe Connect (Express) con onboarding flow.
- Configurar Supabase Storage (buckets por tenant).

### Fase 1 — Core Taller
- CRUD de catálogo por taller.
- Calendario y disponibilidad por taller.
- Flujo de reserva (guest + registrado) contextualizado por tenant.
- Panel de admin del taller (citas, catálogo, configuración).
- Notificaciones por email.

### Fase 2 — Buscador y Público
- Página principal con buscador de talleres.
- Perfil público de cada taller.
- SEO (metadata, sitemap dinámico, JSON-LD para LocalBusiness).

### Fase 3 — Monetización y Super Admin
- Panel de super admin.
- Planes SaaS por niveles (listed → starter → professional → enterprise).
- Onboarding self-service para talleres listados → asociados.
- Stripe Billing para cobro de suscripciones de plataforma.
- Dashboard de métricas: MRR, churn, conversión listado→asociado.

### Fase 4 — Crecimiento
- Valoraciones y reseñas.
- Geolocalización.
- Blog por taller.

---

## 9. Decisiones Tomadas y Riesgos

### 9.1 Decisiones resueltas

| # | Tema | Decisión | Justificación |
|---|------|----------|---------------|
| 1 | **Base de datos** | Supabase (PostgreSQL) | SQL relacional con JOINs, RLS nativo para multi-tenancy, full-text search, extensiones (PostGIS). Escala mejor que Firestore para queries complejas. |
| 2 | **Autenticación** | Supabase Auth | JWT integrado con RLS. Un solo sistema para auth + DB. Email/contraseña, Google, Magic Link. |
| 3 | **Pagos multi-tenant** | Stripe Connect (Express) | Modelo marketplace. Split automático, un solo webhook, KYC delegado a Stripe, comisión nativa. |
| 4 | **Aislamiento de datos** | RLS con `tenant_id` por tabla | PostgreSQL RLS hace el aislamiento a nivel de DB, imposible de bypasear desde la app. |
| 5 | **Hosting** | Vercel | Deploy automático, Edge Network, preview deploys, integración nativa con Next.js. |
| 6 | **Backend API** | Next.js API Routes + Supabase Edge Functions | Webhooks y lógica de negocio server-side. Edge Functions para jobs asíncronos. Permite futura API para apps móviles. |

| 7 | **Monetización** | SaaS por niveles (tiered pricing) | Planes de suscripción para talleres. Sin comisión por reserva de momento. |
| 8 | **Talleres no asociados** | Listado gratuito en buscador | Los talleres no suscritos aparecen con info básica como lead magnet. CTA de captación B2B. |
| 9 | **Migración TotalnetDetail** | No migrar | TotalnetDetail sigue operando independiente. Sin migración de datos por ahora. |

### 9.2 Planes SaaS de la plataforma

| Plan | Precio mensual | Precio anual (2 meses gratis) | Límites | Funcionalidades |
|------|----------------|-------------------------------|---------|------------------|
| **Listed** (gratis) | 0 € | 0 € | Sin límites | Ficha básica en el buscador (nombre, dirección, descripción). Sin reservas. CTA de captación. |
| **Starter** | 29 € | 290 € | 100 reservas/mes, 50 servicios en catálogo | Perfil completo, catálogo de servicios, sistema de reservas, calendario, notificaciones email. |
| **Professional** | 79 € | 790 € | 500 reservas/mes, 200 servicios en catálogo, 100 suscripciones activas | Todo Starter + suscripciones de clientes, facturación, analytics básico. |
| **Enterprise** | 199 € | 1.990 € | Ilimitado | Todo Professional + dominio custom, API access, soporte prioritario, analytics avanzado. |

### 9.3 Riesgos y decisiones pendientes

| # | Tema | Opciones | Estado |
|---|------|----------|--------|
| 1 | **Dominio custom por taller** | ¿Permitir que un taller use su dominio propio apuntando a TuTaller? | ⏳ Futuro |
| 2 | **Fuente de talleres listados** | ¿Scraping de directorios? ¿Alta manual? ¿Importación CSV? | ⏳ Pendiente (CSV import implementado) |

---

## 10. Glosario

| Término | Definición |
|---------|-----------|
| **Tenant** | Un taller registrado en la plataforma. Unidad de aislamiento de datos. |
| **Slug** | Identificador URL-friendly del taller (e.g. `taller-lopez-castellon`). |
| **Guest Booking** | Reserva realizada sin cuenta de usuario. |
| **Slot** | Franja horaria disponible para reservas. |
| **Catálogo** | Conjunto de servicios, extras, materiales y paquetes de un taller. |
| **Taller asociado** | Taller con plan de pago activo (Starter+). Tiene reservas y funcionalidades completas. |
| **Taller listado** | Taller en plan Listed (gratis). Solo aparece en el buscador con info básica. Sin reservas. |
| **MRR** | Monthly Recurring Revenue. Ingresos mensuales recurrentes de suscripciones SaaS. |
