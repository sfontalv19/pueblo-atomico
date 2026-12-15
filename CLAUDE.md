# Pueblo Atómico

Tracker de hábitos gamificado en pixel art, basado en *Hábitos Atómicos* (James Clear). Cada hábito
es un edificio del pueblo del usuario; cumplirlo es un "voto" por una identidad y hace crecer el edificio.

Ideas del libro que el producto modela:
- **Identidad**: cada hábito se define como "Soy una persona que..." (`Habit.identity`).
- **Las 4 leyes**: obvio (intención de implementación: cuándo/dónde), atractivo, sencillo, satisfactorio
  (el pueblo crece).
- **Regla de los 2 minutos**: cada hábito tiene una versión mínima (`Habit.twoMinuteVersion`); hacerla
  cuenta como cumplir.
- **Apilar hábitos**: "Después de [ancla], haré [hábito]" (`Habit.anchorHabitId` o `Habit.anchorRoutine`).
- **No fallar dos veces**: fallar un día es normal; dos seguidos es la señal de alerta.

@AGENTS.md

## Stack

- Next.js 16 (App Router, `src/`) + React 19 + TypeScript (strict)
- Tailwind CSS 4
- Prisma 7 + PostgreSQL en Neon (driver adapter `@prisma/adapter-neon`)
- Vitest 5 + Testing Library (jsdom)
- ESLint (`eslint-config-next`)

## Comandos

```bash
npm run dev          # servidor de desarrollo (http://localhost:3000)
npm test             # pruebas una vez (vitest run)
npm run test:watch   # pruebas en modo watch
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run build        # build de producción

npm run db:generate  # regenera el cliente Prisma (también corre en postinstall)
npm run db:migrate   # crea/aplica migraciones en desarrollo (prisma migrate dev)
npm run db:studio    # Prisma Studio
```

Antes de dar una tarea por terminada: `npm test && npm run lint && npm run typecheck`.

## Estructura

- `src/app/` — rutas, layouts y componentes de página (App Router).
- `src/lib/` — código compartido; `src/lib/prisma.ts` es el único punto de creación del cliente Prisma.
- `src/generated/prisma/` — cliente Prisma generado. No editar ni commitear (está en `.gitignore`).
- `src/test/setup.ts` — setup global de Vitest.
- `prisma/schema.prisma` — esquema de datos; `prisma.config.ts` — config del CLI de Prisma.

## Base de datos

- `DATABASE_URL`: conexión **pooled** de Neon, usada por la app en runtime.
- `DIRECT_URL`: conexión **directa** de Neon, usada por el CLI para migraciones.
- Copia `.env.example` a `.env`. Nunca commitear `.env`.
- Todo cambio de esquema va con su migración (`npm run db:migrate -- --name <descripcion>`).
- Fechas de `HabitLog.date` son el día **local** del usuario (`User.timezone`), no UTC.

## Convenciones de código

- **Idioma**: código (identificadores, nombres de archivos, modelos) en inglés; textos de UI, comentarios
  de dominio y documentación en español.
- TypeScript estricto: sin `any`; preferir los tipos generados por Prisma a redefinirlos a mano.
- Importar con el alias `@/` (`@/lib/prisma`), no con rutas relativas largas.
- Server Components por defecto; `"use client"` solo cuando haga falta interactividad.
- Las mutaciones van en Server Actions o Route Handlers, nunca acceso a la BD desde el cliente.
- **Lógica de dominio pura** (rachas, "no fallar dos veces", niveles de edificios, XP) en funciones puras
  en `src/lib/` sin dependencias de Prisma ni de React, para poder probarlas de forma aislada.
- Componentes en PascalCase (`HabitCard.tsx`); utilidades en camelCase (`streaks.ts`).
- Estilos con clases de Tailwind; el pixel art se renderiza con `image-rendering: pixelated`.

## Pruebas (obligatorio)

**Cada feature lleva pruebas.** Un cambio sin pruebas no está terminado.

- Archivos de prueba junto al código que prueban: `foo.ts` → `foo.test.ts`, `Bar.tsx` → `Bar.test.tsx`.
- Lógica de dominio: pruebas unitarias exhaustivas, incluidos casos límite (cambio de día, zonas
  horarias, rachas rotas, el segundo fallo seguido).
- Componentes: Testing Library, consultando por rol/texto visible (`getByRole`), no por clases CSS.
- Un bug corregido lleva una prueba que lo reproduce.
- Las pruebas no deben depender de una base de datos real ni de la red; mockear `@/lib/prisma` cuando haga falta.
