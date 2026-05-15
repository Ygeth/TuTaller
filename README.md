# TuTaller

Plataforma multi-tenant de gestión de reservas para talleres mecánicos y centros de servicios de automoción.

## Stack Técnico

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- **Pagos**: Stripe Connect (Express)
- **Emails**: Resend
- **Hosting**: Vercel

## Desarrollo

```bash
# Instalar dependencias
npm install

# Copiar variables de entorno
cp .env.example .env.local

# Ejecutar servidor de desarrollo
npm run dev

# Formatear código
npm run format

# Verificar tipos
npm run type-check
```

## Estructura del Proyecto

```
├── app/              # Next.js App Router
├── components/       # Componentes React
│   └── ui/          # Componentes shadcn/ui
├── lib/             # Utilidades y helpers
├── hooks/           # Custom React hooks
├── types/           # TypeScript types
├── config/          # Configuración
└── docs/            # Documentación (PRD, EPICS)
```

## Documentación

- [PRD](./docs/PRD.md) - Product Requirements Document
- [EPICS](./docs/EPICS.md) - Épicas y tareas del proyecto

## Licencia

Privado
