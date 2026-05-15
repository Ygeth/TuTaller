# TuTaller — Épicas y Tareas

> Derivado del PRD v0.3 | Organizado por fases de desarrollo

---

## Fase 0 — Fundación ✅ COMPLETADA

### E0.1 — Setup del Proyecto

| ID | Tarea | Estado | Prioridad | Dependencias |
|----|-------|--------|-----------|--------------|
| T0.1.1 | Inicializar proyecto Next.js 15 (App Router) con TypeScript | ✅ | Alta | — |
| T0.1.2 | Configurar Tailwind CSS + shadcn/ui | ✅ | Alta | T0.1.1 |
| T0.1.3 | Configurar ESLint, Prettier, estructura de carpetas | ✅ | Media | T0.1.1 |
| T0.1.4 | Crear proyecto en Supabase (dev + staging) | ✅ | Alta | — |
| T0.1.5 | Configurar variables de entorno (.env.local, .env.example) | ✅ | Alta | T0.1.4 |
| T0.1.6 | Configurar Vercel: conectar repo, preview deploys, env vars | ✅ | Alta | T0.1.1 |
| T0.1.7 | Instalar y configurar Supabase CLI para migraciones locales | ✅ | Alta | T0.1.4 |
| T0.1.8 | Crear Supabase client helpers (browser, server, middleware) | ✅ | Alta | T0.1.4 |

### E0.2 — Schema de Base de Datos

| ID | Tarea | Estado | Prioridad | Dependencias |
|----|-------|--------|-----------|--------------|
| T0.2.1 | Crear migración: tabla `tenants` (con campo `plan`) | ✅ | Alta | T0.1.7 |
| T0.2.2 | Crear migración: tabla `profiles` (vinculada a `auth.users`) | ✅ | Alta | T0.1.7 |
| T0.2.3 | Crear migración: tabla `tenant_members` | ✅ | Alta | T0.2.1, T0.2.2 |
| T0.2.4 | Crear migración: tabla `catalog_items` | ✅ | Alta | T0.2.1 |
| T0.2.5 | Crear migración: tablas `appointments` + `appointment_items` | ✅ | Alta | T0.2.1, T0.2.2 |
| T0.2.6 | Crear migración: tabla `cars` | ✅ | Media | T0.2.2 |
| T0.2.7 | Crear migración: tablas `subscription_types` + `user_subscriptions` | ✅ | Media | T0.2.1, T0.2.2 |
| T0.2.8 | Crear migración: tabla `calendar_config` | ✅ | Alta | T0.2.1 |
| T0.2.9 | Crear migración: tabla `invoices` | ✅ | Media | T0.2.1, T0.2.5 |
| T0.2.10 | Crear índices de rendimiento (tenant_date, slug, location, etc.) | ✅ | Media | T0.2.1–T0.2.9 |
| T0.2.11 | Crear trigger para auto-crear `profiles` al registrarse en auth | ✅ | Alta | T0.2.2 |
| T0.2.12 | Crear trigger para `updated_at` automático en tablas relevantes | ✅ | Baja | T0.2.1–T0.2.9 |

### E0.3 — Row Level Security (RLS)

| ID | Tarea | Estado | Prioridad | Dependencias |
|----|-------|--------|-----------|--------------|
| T0.3.1 | Habilitar RLS en todas las tablas | ✅ | Alta | E0.2 |
| T0.3.2 | Policy: lectura pública de `tenants` activos (anon) | ✅ | Alta | T0.3.1 |
| T0.3.3 | Policy: lectura pública de `catalog_items` de tenants activos (anon) | ✅ | Alta | T0.3.1 |
| T0.3.4 | Policy: tenant admin CRUD sobre datos de su tenant (appointments, catalog, config, invoices) | ✅ | Alta | T0.3.1 |
| T0.3.5 | Policy: customer puede insertar appointments y leer sus propios datos | ✅ | Alta | T0.3.1 |
| T0.3.6 | Policy: guest (anon) puede insertar appointments | ✅ | Alta | T0.3.1 |
| T0.3.7 | Policy: customer CRUD sobre sus propios `cars` | ✅ | Media | T0.3.1 |
| T0.3.8 | Policy: superadmin bypass (vía service_role en server-side) | ✅ | Alta | T0.3.1 |
| T0.3.9 | Tests de aislamiento: verificar que un admin no puede ver datos de otro tenant | ✅ | Alta | T0.3.4 |

### E0.4 — Autenticación

| ID | Tarea | Estado | Prioridad | Dependencias |
|----|-------|--------|-----------|--------------|
| T0.4.1 | Configurar Supabase Auth: providers (email/password, Google, Magic Link) | ✅ | Alta | T0.1.4 |
| T0.4.2 | Crear middleware Next.js para verificar sesión Supabase | ✅ | Alta | T0.1.8 |
| T0.4.3 | Implementar lógica de tenant context: extraer `tenant_id` del JWT / URL | ✅ | Alta | T0.4.2, T0.2.3 |
| T0.4.4 | Crear página `/login` con formularios de auth | ✅ | Alta | T0.4.1, T0.1.2 |
| T0.4.5 | Crear página `/registro` con flujo de alta de cliente | ✅ | Alta | T0.4.1 |
| T0.4.6 | Implementar protección de rutas: `/admin` (taller_admin), `/superadmin` (superadmin) | ✅ | Alta | T0.4.2, T0.4.3 |
| T0.4.7 | Custom claims en JWT: inyectar role y tenant_id activo | ✅ | Alta | T0.4.3 |
| T0.4.8 | Crear hook `useAuth` con contexto de usuario, rol y tenant | ✅ | Alta | T0.4.7 |

### E0.5 — Stripe Connect Setup

| ID | Tarea | Estado | Prioridad | Dependencias |
|----|-------|--------|-----------|--------------|
| T0.5.1 | Crear cuenta Stripe Platform y activar Connect | ✅ | Alta | — |
| T0.5.2 | Implementar API route: crear Connected Account (Express) para un taller | ✅ | Alta | T0.5.1 |
| T0.5.3 | Implementar flujo de onboarding: Account Link → redirect → verificación | ✅ | Alta | T0.5.2 |
| T0.5.4 | Guardar `stripe_account_id` en tabla `tenants` tras onboarding | ✅ | Alta | T0.5.3, T0.2.1 |
| T0.5.5 | Crear API route: webhook `/api/webhooks/stripe` (verificar firma, parsear eventos) | ✅ | Alta | T0.5.1 |
| T0.5.6 | Implementar handler de webhook: `account.updated` (estado de verificación del taller) | ✅ | Media | T0.5.5 |

### E0.6 — Supabase Storage

| ID | Tarea | Estado | Prioridad | Dependencias |
|----|-------|--------|-----------|--------------|
| T0.6.1 | Crear bucket `tenant-assets` con policies por tenant | ✅ | Media | T0.1.4 |
| T0.6.2 | Crear helper de upload con path `{tenant_id}/{type}/{filename}` | ✅ | Media | T0.6.1 |
| T0.6.3 | Crear componente reutilizable de upload de imagen | ✅ | Media | T0.6.2, T0.1.2 |

---

## Fase 1 — ✅ Core Taller

### E1.1 — ✅ Catálogo de Servicios

| ID | Tarea | Estado | Prioridad | Dependencias |
|----|-------|--------|-----------|--------------|
| T1.1.1 | Crear tipos TypeScript para `CatalogItem`, categorías, etc. | ✅ | Alta | E0.2 |
| T1.1.2 | Crear servicio/hook `useCatalog` (CRUD con Supabase, filtrado por tenant) | ✅ | Alta | T1.1.1, T0.1.8 |
| T1.1.3 | Admin: página de listado de catálogo con tabs por categoría | ✅ | Alta | T1.1.2, T0.4.6 |
| T1.1.4 | Admin: formulario de crear/editar ítem de catálogo | ✅ | Alta | T1.1.3 |
| T1.1.5 | Admin: upload de imagen para ítem de catálogo | ✅ | Media | T1.1.4, T0.6.3 |
| T1.1.6 | Admin: reordenar ítems (drag & drop o flechas) | ✅ | Baja | T1.1.3 |
| T1.1.7 | Admin: activar/desactivar ítems | ✅ | Media | T1.1.3 |
| T1.1.8 | Admin: CRUD de paquetes (selección de ítems incluidos) | ✅ | Media | T1.1.4 |
| T1.1.9 | Público: página `/t/{slug}/servicios` — catálogo del taller | ✅ | Alta | T1.1.2 |

### E1.2 — Calendario y Disponibilidad ✅

| ID | Tarea | Estado | Prioridad | Dependencias |
|----|-------|--------|-----------|--------------|
| T1.2.1 | Crear tipos TypeScript para `CalendarConfig`, slots | ✅ | Alta | E0.2 |
| T1.2.2 | Crear servicio para calcular slots disponibles (working_hours, slot_duration, capacidad, citas existentes) | ✅ | Alta | T1.2.1, T0.2.8, T0.2.5 |
| T1.2.3 | Crear API route: `GET /api/t/{slug}/availability?date=` | ✅ | Alta | T1.2.2 |
| T1.2.4 | Público: componente de calendario interactivo (selección de fecha + slot) | ✅ | Alta | T1.2.3 |
| T1.2.5 | Admin: página de configuración de calendario (horario, capacidad, duración de slot) | ✅ | Alta | T1.2.1, T0.4.6 |
| T1.2.6 | Admin: bloquear/desbloquear fechas manualmente | ✅ | Media | T1.2.5 |

### E1.3 — Flujo de Reserva

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T1.3.1 | Crear tipos TypeScript para `Appointment`, `CartItem`, `BookingType` | Alta | E0.2 |
| T1.3.2 | Crear store de carrito (zustand o context): añadir/quitar servicios, calcular total | Alta | T1.3.1 |
| T1.3.3 | Público: página `/t/{slug}/reservar` — layout del flujo de reserva | Alta | T1.3.2 |
| T1.3.4 | Paso 1: selección de servicios (catálogo + carrito lateral) | Alta | T1.3.3, E1.1 |
| T1.3.5 | Paso 2: selección de fecha y hora (calendario interactivo) | Alta | T1.3.4, E1.2 |
| T1.3.6 | Paso 3 (guest): formulario de datos de contacto + vehículo | Alta | T1.3.5 |
| T1.3.7 | Paso 3 (registrado): seleccionar vehículo guardado o añadir nuevo | Alta | T1.3.5, T0.4.8 |
| T1.3.8 | Paso 4: resumen de reserva y confirmación | Alta | T1.3.6, T1.3.7 |
| T1.3.9 | API route: `POST /api/t/{slug}/appointments` — crear cita (validar disponibilidad, insertar en DB) | Alta | T1.3.8, T1.2.2 |
| T1.3.10 | Integrar Stripe Checkout para pago online (Payment Intent con `transfer_data`) | Alta | T1.3.9, E0.5 |
| T1.3.11 | Handler de webhook: `payment_intent.succeeded` → marcar cita como `paid` | Alta | T1.3.10, T0.5.5 |
| T1.3.12 | Página de confirmación post-reserva | Media | T1.3.9 |
| T1.3.13 | Opción de pago en efectivo (sin Stripe, cita queda como `pending`) | Media | T1.3.9 |

### E1.4 — Panel Admin: Gestión de Citas

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T1.4.1 | Admin: layout del panel (`/admin`) con sidebar de navegación | Alta | T0.4.6, T0.1.2 |
| T1.4.2 | Admin: página de citas — listado con filtros (fecha, estado, búsqueda) | Alta | T1.4.1, T1.3.1 |
| T1.4.3 | Admin: vista detallada de cita (carrito, datos cliente/invitado, pago) | Alta | T1.4.2 |
| T1.4.4 | Admin: cambiar estado de cita (pending → confirmed → completed / cancelled) | Alta | T1.4.3 |
| T1.4.5 | Admin: crear cita manualmente (seleccionar cliente o guest, servicios, fecha) | Media | T1.4.2, E1.3 |
| T1.4.6 | Admin: vista de calendario semanal/mensual con citas | Media | T1.4.2 |
| T1.4.7 | Realtime: suscripción a nuevas citas (Supabase Realtime) | Baja | T1.4.2 |

### E1.5 — Panel Admin: Configuración del Taller

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T1.5.1 | Admin: página de configuración general (nombre, dirección, teléfono, email, descripción) | Alta | T1.4.1 |
| T1.5.2 | Admin: upload de logo y foto de portada | Media | T1.5.1, T0.6.3 |
| T1.5.3 | Admin: configuración de emails de notificación (admin emails) | Media | T1.5.1 |
| T1.5.4 | Admin: ver estado de Stripe Connect (verificado / pendiente) + link a Express Dashboard | Media | T1.5.1, E0.5 |

### E1.6 — Gestión de Vehículos (Cliente)

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T1.6.1 | Crear servicio/hook `useCars` (CRUD para el usuario autenticado) | Media | T0.2.6, T0.4.8 |
| T1.6.2 | Perfil: sección de vehículos (listar, añadir, editar, eliminar) | Media | T1.6.1 |
| T1.6.3 | Integrar selección de vehículo en el flujo de reserva (T1.3.7) | Media | T1.6.1, T1.3.7 |

### E1.7 — Notificaciones por Email

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T1.7.1 | Configurar Resend: API key, dominio verificado | Alta | — |
| T1.7.2 | Crear template base de email (personalizable por taller: logo, colores, nombre) | Alta | T1.7.1 |
| T1.7.3 | Email: confirmación de reserva al cliente | Alta | T1.7.2, T1.3.9 |
| T1.7.4 | Email: notificación de nueva reserva al admin del taller | Alta | T1.7.2, T1.3.9 |
| T1.7.5 | Email: cambio de estado de cita al cliente | Media | T1.7.2, T1.4.4 |
| T1.7.6 | Email: cancelación de cita (al cliente y al admin) | Media | T1.7.2, T1.4.4 |
| T1.7.7 | Edge Function: recordatorio de cita (24h antes) | Baja | T1.7.2 |

---

## Fase 2 — Buscador y Público

### E2.1 — Buscador de Talleres

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T2.1.1 | Página `/` — diseño de homepage con barra de búsqueda principal | Alta | T0.1.2 |
| T2.1.2 | API route o server component: búsqueda de talleres (full-text search en Postgres) | Alta | T0.2.1 |
| T2.1.3 | Página `/buscar` — resultados con filtros (ubicación, categoría) | Alta | T2.1.2 |
| T2.1.4 | Componente `TallerCard` — tarjeta de resultado (asociado vs. listado) | Alta | T2.1.3 |
| T2.1.5 | Diferenciar visualmente talleres asociados (con reserva) vs. listados (solo info + CTA captación) | Alta | T2.1.4 |
| T2.1.6 | Talleres destacados en homepage (asociados con mejor plan primero) | Media | T2.1.1, T2.1.2 |
| T2.1.7 | Paginación o infinite scroll en resultados | Media | T2.1.3 |

### E2.2 — Perfil Público del Taller

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T2.2.1 | Página `/t/{slug}` — perfil de taller asociado (info completa, catálogo, CTA reservar) | Alta | T0.2.1, E1.1 |
| T2.2.2 | Página `/t/{slug}` — variante para taller listado (info básica + CTA captación) | Alta | T2.2.1 |
| T2.2.3 | Formulario de contacto / "Reclamar este taller" para talleres listados | Media | T2.2.2 |
| T2.2.4 | Galería de fotos del taller (asociado) | Baja | T2.2.1, T0.6.1 |

### E2.3 — SEO

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T2.3.1 | Metadata dinámica por taller (`generateMetadata` en `/t/{slug}`) | Alta | T2.2.1 |
| T2.3.2 | JSON-LD: schema `AutoRepair` / `LocalBusiness` por taller | Alta | T2.2.1 |
| T2.3.3 | Sitemap dinámico (`/sitemap.xml`) con todos los talleres | Alta | T0.2.1 |
| T2.3.4 | Robots.txt | Media | T0.1.1 |
| T2.3.5 | OG images dinámicas por taller (usando `next/og`) | Baja | T2.3.1 |

### E2.4 — Perfil del Cliente

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T2.4.1 | Página `/perfil` — datos personales (nombre, email, avatar) | Media | T0.4.8 |
| T2.4.2 | Perfil: historial de reservas (cross-tenant) | Media | T2.4.1, E1.3 |
| T2.4.3 | Perfil: gestión de vehículos (integrar E1.6) | Media | T2.4.1, E1.6 |
| T2.4.4 | Perfil: suscripciones activas (cross-tenant) | Baja | T2.4.1 |

---

## Fase 3 — Monetización y Super Admin

### E3.1 — Panel de Super Admin

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T3.1.1 | Layout del super admin (`/superadmin`) con sidebar | Alta | T0.4.6 |
| T3.1.2 | Dashboard: KPIs globales (talleres activos, reservas totales, MRR, churn) | Alta | T3.1.1 |
| T3.1.3 | Talleres asociados: listado, detalle, edición, activar/desactivar | Alta | T3.1.1 |
| T3.1.4 | Talleres listados: gestión del directorio, alta masiva (CSV), seguimiento de contacto | Alta | T3.1.1 |
| T3.1.5 | Usuarios: listado global, búsqueda, ver detalles y rol | Media | T3.1.1 |
| T3.1.6 | Métricas por taller: nº citas, ingresos, estado de Stripe Connect | Media | T3.1.3 |

### E3.2 — Planes SaaS y Billing de Plataforma

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T3.2.1 | Definir precios y límites de cada plan (Listed, Starter, Professional, Enterprise) | Alta | — |
| T3.2.2 | Crear Stripe Products/Prices para cada plan de plataforma | Alta | T3.2.1, T0.5.1 |
| T3.2.3 | Página de pricing pública para talleres (`/precios` o `/para-talleres`) | Alta | T3.2.1 |
| T3.2.4 | Flujo de suscripción: taller selecciona plan → Stripe Checkout → activación | Alta | T3.2.2 |
| T3.2.5 | Webhook: `customer.subscription.created/updated/deleted` → actualizar `tenants.plan` | Alta | T3.2.4, T0.5.5 |
| T3.2.6 | Middleware/guard: verificar plan del taller antes de permitir funcionalidades (reservas, catálogo, etc.) | Alta | T3.2.5 |
| T3.2.7 | Super Admin: gestión de planes (editar precios, features por nivel) | Media | T3.1.1, T3.2.1 |
| T3.2.8 | Taller Admin: ver plan actual, upgrade/downgrade, portal de billing Stripe | Media | T3.2.4 |

### E3.3 — Onboarding Self-Service de Talleres

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T3.3.1 | Página `/para-talleres` — landing de captación B2B | Alta | T3.2.3 |
| T3.3.2 | Flujo de registro de taller: crear cuenta → crear tenant → seleccionar plan → Stripe Connect onboarding | Alta | E0.4, E0.5, T3.2.4 |
| T3.3.3 | Wizard de configuración inicial del taller (datos, logo, primer servicio, horario) | Media | T3.3.2, E1.5, E1.1 |
| T3.3.4 | Email de bienvenida al nuevo taller con guía de primeros pasos | Media | T3.3.2, T1.7.1 |

### E3.4 — Suscripciones de Clientes (por Taller)

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T3.4.1 | Admin: CRUD de tipos de suscripción del taller | Alta | T0.2.7, T1.4.1 |
| T3.4.2 | Público: página de planes de suscripción del taller (`/t/{slug}/suscripciones`) | Alta | T3.4.1 |
| T3.4.3 | Flujo de suscripción: cliente selecciona plan → Stripe Checkout (vía Connected Account) | Alta | T3.4.2, E0.5 |
| T3.4.4 | Webhook: gestionar eventos de suscripción (created, updated, cancelled) → actualizar `user_subscriptions` | Alta | T3.4.3, T0.5.5 |
| T3.4.5 | Integrar suscripción en flujo de reserva: detectar plan activo, marcar servicios incluidos | Alta | T3.4.4, E1.3 |
| T3.4.6 | Admin: ver suscriptores activos, estados de pago | Media | T3.4.4, T1.4.1 |
| T3.4.7 | Cliente: gestionar suscripción desde perfil (Stripe Customer Portal) | Media | T3.4.4, E2.4 |

### E3.5 — Facturación

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T3.5.1 | Admin: generar factura desde una cita completada | Media | T0.2.9, T1.4.3 |
| T3.5.2 | Admin: listado de facturas con filtros (fecha, estado, cliente) | Media | T3.5.1 |
| T3.5.3 | Admin: editar y anular facturas | Media | T3.5.2 |
| T3.5.4 | Generar PDF de factura (server-side) | Media | T3.5.1 |
| T3.5.5 | Enviar factura por email al cliente | Baja | T3.5.4, T1.7.1 |
| T3.5.6 | Numeración automática de facturas por taller (secuencial) | Media | T3.5.1 |

---

## Fase 4 — Crecimiento

### E4.1 — Valoraciones y Reseñas

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T4.1.1 | Crear tabla `reviews` (tenant_id, user_id, rating, comment, appointment_id) | Media | E0.2 |
| T4.1.2 | RLS: solo el cliente puede crear review tras cita completada | Media | T4.1.1 |
| T4.1.3 | Público: mostrar valoración media y reseñas en perfil del taller | Media | T4.1.1, E2.2 |
| T4.1.4 | Email post-cita: solicitar valoración (Edge Function, 48h después) | Baja | T4.1.1, T1.7.1 |
| T4.1.5 | Admin: ver y responder reseñas | Baja | T4.1.1, T1.4.1 |

### E4.2 — Geolocalización

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T4.2.1 | Activar extensión PostGIS en Supabase | Media | T0.1.4 |
| T4.2.2 | Crear función SQL de búsqueda por proximidad (earth_distance) | Media | T4.2.1 |
| T4.2.3 | Buscador: filtro "cerca de mi" usando geolocalización del navegador | Media | T4.2.2, E2.1 |
| T4.2.4 | Mapa interactivo en resultados de búsqueda (Mapbox o Google Maps) | Baja | T4.2.3 |

### E4.3 — Blog por Taller

| ID | Tarea | Prioridad | Dependencias |
|----|-------|-----------|--------------|
| T4.3.1 | Crear tabla `blog_posts` (tenant_id, title, slug, content, published, etc.) | Baja | E0.2 |
| T4.3.2 | Admin: editor markdown con preview para crear/editar posts | Baja | T4.3.1, T1.4.1 |
| T4.3.3 | Público: listado de posts del taller (`/t/{slug}/blog`) | Baja | T4.3.1 |
| T4.3.4 | Público: página de post individual con SEO | Baja | T4.3.3 |
| T4.3.5 | Incluir posts en sitemap dinámico | Baja | T4.3.4, T2.3.3 |

---

## Resumen

| Fase | Épicas | Tareas | Prioridad alta |
|------|--------|--------|----------------|
| **Fase 0** — Fundación | 6 | 38 | 28 |
| **Fase 1** — Core Taller | 7 | 39 | 27 |
| **Fase 2** — Buscador y Público | 4 | 18 | 11 |
| **Fase 3** — Monetización | 5 | 29 | 17 |
| **Fase 4** — Crecimiento | 3 | 14 | 0 |
| **Total** | **25** | **138** | **83** |