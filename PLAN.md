# Final Fantasy: The Crystal Bestiary & Party Manager
## Plan de Desarrollo

---

## 1. Visión General

| Campo         | Detalle                                          |
|---------------|--------------------------------------------------|
| **Proyecto**  | The Crystal Bestiary & Party Manager             |
| **Temática**  | Final Fantasy — Pixel Remaster                   |
| **Frontend**  | Stencil (Web Components)                         |
| **Backend**   | Scala — Play Framework                           |
| **BBDD**      | SQLite                                           |
| **Estilo**    | Fondo azul degradado, bordes blancos dobles, cursor mano |

---

## 2. Objetivos del Sistema

1. **Catálogo de Criaturas (Bestiary)** — Lista, búsqueda y ficha detallada de criaturas del mundo FF.
2. **Gestor de Equipo (Party Manager)** — Reclutar personajes, asignar roles (Warrior, Mage, Healer, Thief…) y organizar el equipo activo (máx. 4 miembros).
3. **Reto Vibe** — Efecto visual de "disolución" (fade-out con ruido tipo dissolve) al eliminar cualquier entidad.

---

## 3. Arquitectura General

```
┌────────────────────────────────────────────────────┐
│                   BROWSER (SPA)                    │
│  Stencil Web Components  ←→  REST API (JSON)       │
└────────────────────┬───────────────────────────────┘
                     │ HTTP / AJAX
┌────────────────────▼───────────────────────────────┐
│              BACKEND  (Play Framework / Scala)      │
│  Router → Controllers → Services → Repository      │
└────────────────────┬───────────────────────────────┘
                     │ JDBC / Anorm
┌────────────────────▼───────────────────────────────┐
│                  SQLite  (crystal.db)               │
└────────────────────────────────────────────────────┘
```

---

## 4. Estructura de Directorios

```
Prueba IA 2/
├── PLAN.md                        ← Este archivo
├── CLAUDE.md                      ← Reglas del agente
├── PROMPT_LOG.md                  ← Historial de prompts
│
├── frontend/                      ← Stencil project
│   ├── src/
│   │   ├── components/
│   │   │   ├── app-root/          ← Router principal
│   │   │   ├── ff-navbar/         ← Barra de navegación pixel
│   │   │   ├── ff-bestiary/       ← Vista catálogo criaturas
│   │   │   ├── ff-creature-card/  ← Tarjeta de criatura
│   │   │   ├── ff-party-manager/  ← Vista gestor de equipo
│   │   │   ├── ff-character-card/ ← Tarjeta de personaje
│   │   │   ├── ff-modal-form/     ← Modal de creación/edición
│   │   │   └── ff-dissolve/       ← Componente efecto disolución
│   │   ├── assets/
│   │   │   ├── sprites/           ← Pixel art sprites
│   │   │   └── sounds/            ← SFX (opcional)
│   │   ├── global/
│   │   │   ├── app.css            ← Variables CSS + reset
│   │   │   └── pixel-theme.css    ← Sistema de diseño Pixel-Remaster
│   │   └── utils/
│   │       ├── api.ts             ← Cliente HTTP centralizado
│   │       └── dissolve.ts        ← Lógica del efecto WebGL/Canvas
│   ├── stencil.config.ts
│   └── package.json
│
└── backend/                       ← Play Framework project
    ├── app/
    │   ├── controllers/
    │   │   ├── CreatureController.scala
    │   │   └── PartyController.scala
    │   ├── models/
    │   │   ├── Creature.scala
    │   │   ├── Character.scala
    │   │   └── PartyMember.scala
    │   ├── repositories/
    │   │   ├── CreatureRepository.scala
    │   │   └── PartyRepository.scala
    │   └── services/
    │       ├── CreatureService.scala
    │       └── PartyService.scala
    ├── conf/
    │   ├── application.conf       ← Config SQLite + CORS
    │   ├── routes                 ← Definición de rutas REST
    │   └── evolutions/
    │       └── default/
    │           └── 1.sql          ← Schema inicial SQLite
    ├── test/
    │   ├── CreatureControllerSpec.scala
    │   └── PartyControllerSpec.scala
    └── build.sbt
```

---

## 5. Modelo de Datos (SQLite)

### 5.1 Tabla `creatures`

```sql
CREATE TABLE creatures (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    type        TEXT    NOT NULL,         -- Beast, Undead, Dragon, Elemental…
    hp          INTEGER NOT NULL DEFAULT 100,
    mp          INTEGER NOT NULL DEFAULT 50,
    attack      INTEGER NOT NULL DEFAULT 10,
    defense     INTEGER NOT NULL DEFAULT 10,
    description TEXT,
    sprite_url  TEXT,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 5.2 Tabla `characters`

```sql
CREATE TABLE characters (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    role        TEXT    NOT NULL,         -- Warrior, Mage, Healer, Thief, Summoner
    level       INTEGER NOT NULL DEFAULT 1,
    hp          INTEGER NOT NULL DEFAULT 200,
    mp          INTEGER NOT NULL DEFAULT 80,
    strength    INTEGER NOT NULL DEFAULT 10,
    magic       INTEGER NOT NULL DEFAULT 10,
    sprite_url  TEXT,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 5.3 Tabla `party`

```sql
CREATE TABLE party (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    character_id INTEGER NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
    slot         INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 4),
    is_active    INTEGER NOT NULL DEFAULT 1,  -- 0 = reserva
    UNIQUE(slot, is_active)                   -- sólo 1 por slot activo
);
```

---

## 6. API REST (Play Routes)

### Criaturas

| Método | Ruta                       | Descripción                  |
|--------|----------------------------|------------------------------|
| GET    | `/api/creatures`           | Listar todas las criaturas   |
| GET    | `/api/creatures/:id`       | Obtener criatura por ID      |
| POST   | `/api/creatures`           | Crear nueva criatura         |
| PUT    | `/api/creatures/:id`       | Editar criatura              |
| DELETE | `/api/creatures/:id`       | Eliminar criatura            |

### Personajes

| Método | Ruta                       | Descripción                    |
|--------|----------------------------|--------------------------------|
| GET    | `/api/characters`          | Listar todos los personajes    |
| GET    | `/api/characters/:id`      | Obtener personaje por ID       |
| POST   | `/api/characters`          | Reclutar nuevo personaje       |
| PUT    | `/api/characters/:id`      | Editar personaje               |
| DELETE | `/api/characters/:id`      | Eliminar personaje (con vibe)  |

### Party

| Método | Ruta                       | Descripción                         |
|--------|----------------------------|-------------------------------------|
| GET    | `/api/party`               | Ver equipo activo (slots 1-4)       |
| POST   | `/api/party`               | Añadir personaje al equipo          |
| PUT    | `/api/party/:id`           | Mover personaje a otro slot         |
| DELETE | `/api/party/:id`           | Retirar personaje del equipo        |

---

## 7. Sistema de Diseño — Pixel Remaster

### 7.1 Variables CSS Globales

```css
:root {
  /* Colores */
  --ff-blue-dark:    #0a0e2a;
  --ff-blue-mid:     #1a2a6c;
  --ff-blue-light:   #2e4a9e;
  --ff-white:        #f0f0f0;
  --ff-gold:         #ffd700;
  --ff-crystal:      #7ec8e3;

  /* Gradiente principal */
  --ff-bg: linear-gradient(180deg, var(--ff-blue-dark) 0%, var(--ff-blue-mid) 50%, var(--ff-blue-light) 100%);

  /* Fuente pixel */
  --ff-font: 'Press Start 2P', monospace;

  /* Bordes dobles */
  --ff-border: 3px double var(--ff-white);
  --ff-border-inner: 1px solid rgba(255,255,255,0.3);
}
```

### 7.2 Panel Base (mixin)

```css
.ff-panel {
  background: rgba(10, 14, 42, 0.85);
  border: var(--ff-border);
  outline: var(--ff-border-inner);
  outline-offset: -6px;
  font-family: var(--ff-font);
  color: var(--ff-white);
  cursor: url('assets/hand-cursor.cur'), pointer;
}
```

### 7.3 Efecto Disolución (Dissolve Vibe)

Implementación por fases usando **Canvas 2D + Web Animations API**:

```
1. Se dispara el DELETE en la API
2. El componente ff-dissolve recibe el trigger
3. Canvas superpuesto captura el elemento con html2canvas
4. Shader de ruido Perlin simula píxeles que desaparecen
5. Animación de 800ms con easing out
6. Al completar: el elemento se elimina del DOM
```

**Referencia de algoritmo:**
- Noise texture generada con algoritmo Simplex (simplex-noise npm)
- Cada frame: umbral de ruido aumenta → más píxeles transparentes
- Color shift final hacia azul (crystal fade)

---

## 8. Fases de Desarrollo

### Fase 0 — Setup del Entorno *(Día 1)*

- [x] Inicializar proyecto Stencil: `npm init stencil app frontend`
- [x] Crear proyecto Play: `sbt new playframework/play-scala-seed.g8`
- [x] Configurar SQLite en `application.conf` (librería `sqlite-jdbc`)
- [x] Configurar CORS en Play para desarrollo local
- [x] Instalar fuente `Press Start 2P` (Google Fonts)
- [x] Setup proxy Stencil → Play (puerto 9000) — vía nginx Docker

### Fase 1 — Backend: Modelo y BBDD *(Día 2)*

- [x] Crear evolution `1.sql` con schema completo
- [x] Implementar modelos Scala (`case class` + JSON formats con Play JSON)
- [x] Implementar repositorios con Anorm (queries SQLite)
- [x] Implementar servicios (lógica de negocio: max 4 en party)
- [x] Implementar controladores REST
- [x] Definir rutas en `conf/routes`
- [x] Tests unitarios de servicios (ScalaTest — CreatureServiceSpec, CharacterServiceSpec, PartyServiceSpec)

### Fase 2 — Frontend: Componentes Base *(Día 3)*

- [x] Crear sistema de diseño global (`pixel-theme.css`) — paneles, botones, stat-bars, paginación, animaciones
- [x] Implementar `app-root` con stencil-router y footer pixel
- [x] Implementar `ff-navbar` con menú pixel, enlace activo y menú móvil
- [x] Implementar `api.ts` (fetch wrapper centralizado con tipos TypeScript)
- [x] Implementar `ff-bestiary` — búsqueda en tiempo real + filtro por tipo + paginación 8 por página
- [x] Implementar `ff-creature-card` — barras de stat animadas, color por tipo, estado deleting

### Fase 3 — Frontend: Party Manager *(Día 4)*

- [x] Implementar `ff-party-manager` — grid de 4 slots con colores por rol
- [x] Implementar `ff-character-card` — tarjeta con barras de stat y badge de rol, modo compact
- [x] Lógica de drag-and-drop HTML5 entre roster y slots (y entre slots)
- [x] Formulario de reclutamiento (`ff-modal-form`) con validación por campo y grid 2 columnas
- [x] Validación: máximo 4 miembros activos (frontend + backend)

### Fase 4 — Reto Vibe: Efecto Disolución *(Día 5)*

- [x] `simplex-noise` inline en `dissolve.ts` (sin dependencia de runtime extra)
- [x] Implementar `dissolve.ts` — motor Canvas: partículas cristalinas con noise, velocidad radial, easing, sparkle
- [x] Crear componente `ff-dissolve` HOC con `active` prop + evento `dissolveEnd`
- [x] Integrar en delete de creature (`ff-bestiary`) — animación antes de la llamada API
- [x] Integrar en delete de character (`ff-party-manager`) — idem
- [x] Paleta crystal blue #7ec8e3 / gold #ffd700 / violet #b07ee3 · 700 ms · resolución 4 px

### Fase 5 — Polish & Testing *(Día 6)*

- [x] Añadir sprites pixel-art de criaturas — 7 SVG 32×32 inline (`creature-sprites.ts`)
- [x] Cursor pixel personalizado — SVG data-URI cursor default + pointer dorado (`pixel-theme.css`)
- [x] Animaciones de entrada: `ff-pixel-slide-up`, `ff-pixel-pop`, `ff-scanline`, `ff-page-enter`
- [x] Tests E2E con Playwright — `e2e/crystal-bestiary.spec.ts` + `playwright.config.ts`
- [x] Revisión de accesibilidad: focus-visible ring, skip-link, ARIA labels, reduced-motion
- [x] OG meta tags, skip-link en `index.html`, `id="main-content"` en app-root

### Fase 6 — Documentación *(Día 7)*

- [x] `README.md` completo — capturas ASCII, setup Docker/local, features, stack
- [x] `docs/API.md` — 14 endpoints con request/response bodies, tablas de campos, errores y ejemplos curl
- [x] `docs/ARCHITECTURE.md` — diagrama de sistema, decisiones técnicas, schema SQL, flujo de datos, WCAG, Docker setup
- [x] Criterios de aceptación actualizados en `PLAN.md` (todos ✅)

---

## 9. Dependencias Clave

### Frontend (package.json)

```json
{
  "dependencies": {
    "@stencil/core": "^4.x",
    "@stencil/router": "^2.x",
    "simplex-noise": "^4.x"
  },
  "devDependencies": {
    "typescript": "^5.x",
    "jest": "^29.x",
    "@playwright/test": "^1.x"
  }
}
```

### Backend (build.sbt)

```scala
libraryDependencies ++= Seq(
  "org.playframework" %% "play"        % "3.0.x",
  "org.xerial"         % "sqlite-jdbc" % "3.45.x",
  "org.playframework" %% "play-anorm"  % "3.0.x",
  "com.typesafe.play" %% "play-json"   % "3.0.x",
  "org.scalatestplus.play" %% "scalatestplus-play" % "7.0.x" % Test
)
```

---

## 10. Criterios de Aceptación

| #  | Criterio                                                         | Estado |
|----|------------------------------------------------------------------|--------|
| 1  | Listar criaturas con nombre, tipo y stats                        | ✅     |
| 2  | Crear/editar/eliminar criaturas via formulario modal             | ✅     |
| 3  | Listar personajes reclutados con rol y nivel                     | ✅     |
| 4  | Asignar personaje a slot de party (1-4)                          | ✅     |
| 5  | Impedir más de 4 miembros activos en la party                    | ✅     |
| 6  | Fondo azul degradado visible en toda la app                      | ✅     |
| 7  | Todos los paneles con borde blanco doble                         | ✅     |
| 8  | Cursor de mano en todos los elementos interactivos               | ✅     |
| 9  | Efecto disolución (fade+ruido) al eliminar cualquier entidad     | ✅     |
| 10 | API REST responde correctamente con JSON bien formado            | ✅     |

---

---

## 11. Party Builder con Assets GIF + Botón de Batalla *(2026-02-26)*

- [x] Nueva tabla `party_slots` (`backend/conf/evolutions/default/2.sql`)
- [x] Modelo `PartySlot` en `Models.scala`
- [x] `PartySlotRepository.scala` — findAll / upsert / remove / clear
- [x] `PartySlotService.scala` — validación de slot (1-4) y clase válida, sin duplicados
- [x] `PartySlotController.scala` — GET/POST/DELETE `/api/party-slots`
- [x] Rutas añadidas en `conf/routes`
- [x] `stencil.config.ts` — copia de `assets/party` al output
- [x] `api.ts` — tipo `PartySlot` + `partySlotsApi`
- [x] `ff-party-manager` reescrito: 5 tiles GIF seleccionables + 4 slots con GIF + botón Start Battle
- [x] `ff-battle` — pantalla con GIFs _attack + botón volver
- [x] Ruta `/battle` añadida en `app-root`

---

## 12. Pantalla de Batalla completa *(2026-02-26)*

- [x] Ver **`BATTLE_PLAN.md`** para el plan detallado.
- [x] `frontend/src/utils/battle.ts` — tipos BattleHero/BattleCreature, createBattleHeroes, pickRandomCreatures, toBattleCreatures, dealDamage, pickRandomBackground
- [x] `ff-battle` — carga party + criaturas; arena dos columnas (héroes izquierda, criaturas derecha); stats encima del sprite; batalla automática por turnos; ff-dissolve al morir; redirección a Party a los 3 s
- [x] `ff-battle.css` — layout, fondo opcional (assets/background), loading/redirect/empty
- [x] Carpeta `frontend/src/assets/background/` — añadir bg1.png, bg2.png, bg3.png para fondos aleatorios

*Generado: 2026-02-25 — Crystal Bestiary & Party Manager*
