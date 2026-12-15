# Pueblo Atómico 🏘️

> Cada hábito es un voto por la persona que quieres ser. Cada voto levanta tu pueblo.

**Pueblo Atómico** es un tracker de hábitos gamificado en pixel art, inspirado en *Hábitos Atómicos*
de James Clear. En lugar de una lista de casillas, cada hábito es un edificio de tu pueblo: cuanto más
lo practicas, más crece.

## La idea

| Concepto del libro | Cómo aparece en el juego |
| --- | --- |
| **Identidad** | Cada hábito se define como *"Soy una persona que..."*. Cumplirlo es un voto por esa identidad. |
| **1.ª ley — Hazlo obvio** | Intención de implementación: *cuándo* y *dónde* lo harás. |
| **Apilar hábitos** | *"Después de [hábito ancla], haré [nuevo hábito]"*. Los edificios apilados se conectan en el pueblo. |
| **2.ª ley — Hazlo atractivo** | Ver tu pueblo crecer en pixel art. |
| **3.ª ley — Hazlo sencillo** | **Regla de los 2 minutos**: cada hábito tiene una versión mínima que también cuenta. |
| **4.ª ley — Hazlo satisfactorio** | Cada día cumplido suma experiencia y el edificio sube de nivel. |
| **No fallar dos veces** | Fallar un día no destruye nada; fallar dos seguidos activa una alerta en el pueblo. |

## Modelo de datos

- **User** — jugador/a y su zona horaria.
- **Habit** — nombre, identidad, versión de 2 minutos, cuándo/dónde y hábito (o rutina) ancla.
- **HabitLog** — un registro por hábito y día: completado o no, y si fue la versión de 2 minutos.
- **Building** — el edificio de cada hábito: tipo, nivel, experiencia y posición en el pueblo.

Ver [`prisma/schema.prisma`](prisma/schema.prisma).

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Prisma · PostgreSQL (Neon) · Vitest

## Empezar

Requisitos: Node.js 22+ y una base de datos PostgreSQL en [Neon](https://neon.tech).

```bash
npm install
cp .env.example .env      # rellena DATABASE_URL y DIRECT_URL con los datos de Neon
npm run db:migrate        # crea las tablas
npm run dev               # http://localhost:3000
```

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Ejecuta las pruebas |
| `npm run lint` | ESLint |
| `npm run typecheck` | Comprobación de tipos |
| `npm run db:migrate` | Migraciones de Prisma en desarrollo |
| `npm run db:studio` | Explorador de datos de Prisma |

## Estado

🚧 En construcción: primera sesión (scaffolding, esquema de datos y documentación).
