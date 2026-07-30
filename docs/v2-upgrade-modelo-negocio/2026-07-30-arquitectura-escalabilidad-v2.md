# Arquitectura de Escalabilidad y Generalización de Negocio (v2)
**Fecha**: 30 de Julio de 2026

## Contexto y Problema
La aplicación "TuTaller" fue concebida inicialmente como una solución multi-tenant específica para talleres mecánicos. El esquema de datos, la terminología de la interfaz y la lógica de negocio están fuertemente acoplados al sector automotriz (uso de "vehículos", "matrículas", "marcas", etc.).

Sin embargo, el modelo de negocio core —gestión de citas, catálogo de servicios, suscripciones y pagos multi-tenant— es altamente escalable a cualquier sector de servicios. Para maximizar el valor de la plataforma, es necesario abstraer estas entidades sin romper la funcionalidad actual de los talleres ya existentes.

## Decisión de Diseño: Abstracción por "Sector de Negocio"

Se ha decidido implementar una capa de abstracción que permita a la plataforma comportarse de manera dinámica según el tipo de negocio del tenant.

### 1. Evolución del Modelo de Datos
- **Entidad Genérica de Activos**: Migrar la lógica de `cars` hacia `service_assets`. Un "asset" es el sujeto del servicio.
    - Taller: Coche
    - Peluquería Canina: Mascota
    - Academia: Alumno
    - Salud: Paciente
- **Metadata Dinámica**: Uso extensivo de columnas `JSONB` en `tenants` y `appointments` para capturar atributos específicos de cada sector sin migraciones de esquema frecuentes.
- **Tipificación de Tenant**: Añadir `business_sector` a la tabla `tenants`.

### 2. Capa de Traducción de Interfaz (Glossary Layer)
Implementar un sistema de términos dinámicos que cambie las etiquetas de la UI basándose en el sector:
- `/admin` -> Mostrará "Gestión de Pacientes" en lugar de "Gestión de Vehículos" si el sector es `health`.

### 3. Marketplace Multi-Sector
El buscador global (`/buscar`) evolucionará para permitir el filtrado por sector, permitiendo que "TuTaller" se convierta en una plataforma paraguas para diversos tipos de servicios locales.

## Consecuencias y Trade-offs

### Pros
- **Apertura de Mercado**: Permite pivotar o expandir el modelo de negocio a sectores con mayor margen o demanda sin reconstruir la app.
- **Unificación de Código**: Una sola base de código gestiona múltiples verticales de negocio.
- **Valor Agregado**: Los talleres actuales se benefician de una plataforma más robusta y un buscador con más tráfico.

### Contras
- **Complejidad de UI**: El frontend debe ser más inteligente y dinámico para manejar diferentes etiquetas y formularios.
- **Migración de Datos**: Requiere un proceso cuidadoso para mover los datos actuales de `cars` a la nueva estructura de `assets` sin pérdida de información.
- **Curva de Aprendizaje**: Los nuevos desarrolladores deben entender la abstracción genérica antes de tocar código específico de un sector.

## Próximos Pasos (Fase 1 de Escalabilidad)
1. Crear migración SQL para `tenants.business_sector`.
2. Crear tabla `service_assets` y script de migración de `cars`.
3. Implementar `TerminologyContext` en el frontend.
