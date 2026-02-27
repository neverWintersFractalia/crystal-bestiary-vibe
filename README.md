# 🗡️ Crystal Bestiary & Party Manager
### Final Fantasy — Pixel Remaster Edition

> Un gestor de catálogo de criaturas y equipo de aventureros con estética *Final Fantasy Pixel Remaster*: fondo azul degradado, tipografía Press Start 2P, paneles con doble borde dorado y efecto de disolución cristalina al eliminar entidades.

---

## 📸 Capturas de Pantalla

### Bestiary — Catálogo de Criaturas
```
┌──────────────────────────────────────────────────────────────────┐
│  ✦ Crystal Bestiary ✦        [Bestiary]  [Party]      ≡ Menú   │
├──────────────────────────────────────────────────────────────────┤
│  ⚔ BESTIARY                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │ [🐉 Sprite]  │  │ [💀 Sprite]  │  │ [⚙ Sprite]   │           │
│  │  Ifrit       │  │  Lich King   │  │  Omega Mk XII│           │
│  │  ▓▓ Dragon   │  │  ░░ Undead   │  │  ▒▒ Machine  │           │
│  │  HP ████ 850 │  │  HP ████ 600 │  │  HP ████ 999 │           │
│  │  MP ███  450 │  │  MP ███  800 │  │  MP ██   200 │           │
│  │  [✏ Edit][✕] │  │  [✏ Edit][✕] │  │  [✏ Edit][✕] │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │ ....         │  │ ....         │  │ ....         │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
└──────────────────────────────────────────────────────────────────┘
```

### Party Manager — Gestión de Equipo
```
┌──────────────────────────────────────────────────────────────────┐
│  👥 PARTY MANAGER                                                │
│                                                                  │
│  ⚔ ACTIVE PARTY  (3 / 4 members)                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │  SLOT 1  │  │  SLOT 2  │  │  SLOT 3  │  │  SLOT 4  │        │
│  │ 🔮 Rydia │  │ ⚔ Cecil  │  │ ✨ Rosa  │  │ — Empty —│        │
│  │ Mage·Lv8 │  │ War·Lv10 │  │ Heal·Lv9 │  │ drop here│        │
│  │        [✕]│  │        [✕]│  │        [✕]│  │          │        │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
│                                                                  │
│  ══════════════════════════════════════                          │
│  📖 ROSTER                              [+ Recruit]             │
│  ┌──────────────────────────────────────────┐                   │
│  │ 🔮 Rydia — Mage · Lv 8   HP:220 [ACTIVE]│                   │
│  │    HP 220  MP 480  STR 12  MAG 95        │                   │
│  │                        [✏] [✕ Delete]    │                   │
│  └──────────────────────────────────────────┘                   │
└──────────────────────────────────────────────────────────────────┘
```

### Efecto Disolución Cristalina
```
Al hacer clic en ✕ Delete:
  1. La tarjeta genera ~1200 partículas pixeladas
  2. Colores cristalinos: azul #7ec8e3 · dorado #ffd700 · violeta #b07ee3
  3. Partículas se dispersan con noise simplex y easing easeOutQuart
  4. Tras 700 ms → API DELETE llamada → elemento retirado del DOM
```

---

## 🐳 Ejecución con Docker *(método recomendado)*

> **Requisito único:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y en marcha.

```bash
# 1. Clonar el repositorio
git clone <repo-url>
cd "Prueba IA 2"

# 2. Construir y arrancar todos los servicios
docker compose up --build

# En segundo plano (detached)
docker compose up --build -d
```

| Servicio      | URL                           | Descripción                         |
|---------------|-------------------------------|-------------------------------------|
| **Frontend**  | http://localhost:3333         | SPA Stencil servida por nginx       |
| **Backend API**| http://localhost:9000/api/   | REST API Play Framework             |
| **Health**    | http://localhost:9000/health  | Health-check endpoint               |

> ⚠️ El backend tarda ~2-3 minutos en arrancar la primera vez (la JVM compila con SBT). El frontend esperará automáticamente gracias al `healthcheck` de Docker.

```bash
# Ver logs en tiempo real
docker compose logs -f

# Ver solo logs del backend
docker compose logs -f backend

# Parar todos los servicios
docker compose down

# Parar y eliminar el volumen SQLite (reset total de datos)
docker compose down -v
```

---

## 💻 Ejecución Local (sin Docker)

### Prerrequisitos

| Herramienta | Versión mínima | Instalación                              |
|-------------|---------------|------------------------------------------|
| Node.js     | 18.x          | https://nodejs.org                       |
| npm         | 9.x           | Incluido con Node.js                     |
| JDK         | 17+           | https://adoptium.net                     |
| SBT         | 1.9+          | https://www.scala-sbt.org/download.html  |

### Backend (Play Framework)

```bash
cd backend

# Arrancar en modo desarrollo (puerto 9000)
sbt run

# O con recarga automática de archivos
sbt ~run
```

### Frontend (Stencil)

```bash
cd frontend

# Instalar dependencias
npm install

# Servidor de desarrollo con hot-reload (puerto 3333 / 3000)
npm start
```

> 💡 Para que el frontend se conecte al backend local, editar `frontend/src/index.html` y cambiar `window.__API_BASE__` de `/api` a `http://localhost:9000/api`.

### Tests E2E con Playwright

```bash
cd frontend

# Instalar navegadores de Playwright (solo la primera vez)
npx playwright install

# Ejecutar todos los tests (requiere app corriendo en localhost:3000)
npm run test.playwright

# Abrir UI interactiva
npm run test.playwright.ui

# Target de URL personalizado
E2E_BASE_URL=http://localhost:3333 npm run test.playwright
```

---

## 🏗️ Stack Tecnológico

| Capa          | Tecnología                          | Versión    |
|---------------|-------------------------------------|------------|
| Frontend      | Stencil.js (Web Components)         | ^4.22.0    |
| Router SPA    | @stencil/router                     | ^2.1.0     |
| Tipografía    | Press Start 2P (Google Fonts)       | —          |
| Efecto VFX    | Canvas API + Simplex Noise (inline) | —          |
| Tests E2E     | Playwright                          | ^1.44.0    |
| Servidor SPA  | nginx (Docker)                      | alpine     |
| Backend       | Scala — Play Framework 3.0          | 3.0.x      |
| ORM           | Anorm (SQL directo)                 | 2.7.x      |
| Base de datos | SQLite                              | 3.45.x     |
| Contenedores  | Docker Compose                      | v2         |

---

## 📁 Estructura del Proyecto

```
Prueba IA 2/
├── docker-compose.yml            ← Orquestación de servicios
├── README.md                     ← Este archivo
├── PLAN.md                       ← Plan de desarrollo y criterios
├── CLAUDE.md                     ← Reglas del agente IA
├── PROMPT_LOG.md                 ← Historial de prompts y acciones
│
├── frontend/                     ← Stencil Web Components
│   ├── src/
│   │   ├── components/
│   │   │   ├── app-root/         ← Shell: router + navbar + footer
│   │   │   ├── ff-navbar/        ← Barra de navegación pixel-art
│   │   │   ├── ff-bestiary/      ← Vista catálogo de criaturas
│   │   │   ├── ff-creature-card/ ← Tarjeta de criatura (con sprite SVG)
│   │   │   ├── ff-party-manager/ ← Gestión de equipo con drag & drop
│   │   │   ├── ff-character-card/← Tarjeta de personaje (normal + compacto)
│   │   │   ├── ff-modal-form/    ← Modal genérico con validación
│   │   │   └── ff-dissolve/      ← HOC efecto disolución cristalina
│   │   ├── global/
│   │   │   ├── app.css           ← Variables CSS + reset base
│   │   │   └── pixel-theme.css   ← Sistema de diseño Pixel-Remaster
│   │   └── utils/
│   │       ├── api.ts            ← Cliente HTTP centralizado
│   │       ├── dissolve.ts       ← Motor Canvas + Simplex Noise
│   │       └── creature-sprites.ts ← Sprites SVG pixel-art inline
│   ├── e2e/
│   │   └── crystal-bestiary.spec.ts ← Tests E2E Playwright
│   ├── playwright.config.ts      ← Configuración Playwright
│   ├── stencil.config.ts
│   ├── tsconfig.json
│   └── package.json
│
└── backend/                      ← Play Framework / Scala
    ├── app/
    │   ├── controllers/          ← Creature, Character, Party, Health
    │   ├── models/               ← Case classes + JSON codecs
    │   ├── repositories/         ← Anorm SQL queries
    │   └── services/             ← Lógica de negocio
    ├── conf/
    │   ├── application.conf      ← Config Play + SQLite URL
    │   ├── routes                ← Definición de rutas REST
    │   └── evolutions/           ← Migraciones SQLite (Anorm Evolutions)
    ├── test/                     ← Tests unitarios Scala
    └── build.sbt                 ← Dependencias SBT
```

---

## 🎮 Funcionalidades

### Bestiary (Catálogo de Criaturas)
- ✅ Listar todas las criaturas con nombre, tipo y stats
- ✅ Buscar por nombre en tiempo real
- ✅ Filtrar por tipo (Beast, Dragon, Elemental, Undead, Fiend, Humanoid, Machine)
- ✅ Paginación (8 criaturas por página)
- ✅ Crear nueva criatura via modal con validación
- ✅ Editar criatura existente
- ✅ Eliminar con efecto de **disolución cristalina** 💎

### Party Manager (Gestor de Equipo)
- ✅ Reclutar nuevos personajes con rol, nivel y estadísticas
- ✅ Visualizar roster completo de personajes
- ✅ Asignar personaje a slot de party (1–4) via **drag & drop**
- ✅ Mover miembro entre slots
- ✅ Retirar miembro del equipo activo
- ✅ Límite de 4 miembros activos (validación frontend + backend)
- ✅ Eliminar personaje con efecto de **disolución cristalina** 💎

### Diseño Visual
- ✅ Tema Pixel Remaster: tipografía `Press Start 2P`, fondo azul degradado
- ✅ Paneles con doble borde (blanco + outline azul oscuro)
- ✅ Cursor pixel-art personalizado (default + puntero dorado)
- ✅ Sprites SVG pixel-art 32×32 para cada tipo de criatura
- ✅ Barras de stat animadas con shimmer
- ✅ Animaciones de entrada staggered por tarjeta
- ✅ Skip-link de accesibilidad + focus-visible ring dorado
- ✅ `prefers-reduced-motion` respetado

---

## 🔌 API REST — Resumen

Ver documentación completa en [`docs/API.md`](docs/API.md).

| Recurso      | Endpoints                          |
|--------------|------------------------------------|
| Creatures    | GET/POST `/api/creatures` · GET/PUT/DELETE `/api/creatures/:id` |
| Characters   | GET/POST `/api/characters` · GET/PUT/DELETE `/api/characters/:id` |
| Party        | GET/POST `/api/party` · PATCH `/api/party/:id/slot` · DELETE `/api/party/:id` |
| Health       | GET `/health`                      |

---

## ✅ Criterios de Aceptación

| #  | Criterio                                                       | Estado |
|----|----------------------------------------------------------------|--------|
| 1  | Listar criaturas con nombre, tipo y stats                      | ✅     |
| 2  | Crear/editar/eliminar criaturas via formulario modal           | ✅     |
| 3  | Listar personajes reclutados con rol y nivel                   | ✅     |
| 4  | Asignar personaje a slot de party (1–4)                        | ✅     |
| 5  | Impedir más de 4 miembros activos en la party                  | ✅     |
| 6  | Fondo azul degradado visible en toda la app                    | ✅     |
| 7  | Todos los paneles con borde blanco doble                       | ✅     |
| 8  | Cursor de mano en todos los elementos interactivos             | ✅     |
| 9  | Efecto disolución (fade + ruido) al eliminar cualquier entidad | ✅     |
| 10 | API REST responde correctamente con JSON bien formado          | ✅     |

---

*Crystal Bestiary & Party Manager — Generado: 2026-02-25*
