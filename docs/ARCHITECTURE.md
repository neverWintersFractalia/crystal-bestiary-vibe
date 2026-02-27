# 🏛️ Architecture & Technical Decisions
### Crystal Bestiary & Party Manager

---

## 1. Visión General del Sistema

```
┌──────────────────────────────────────────────────────────────────────┐
│                        BROWSER (SPA)                                 │
│                                                                      │
│   ┌──────────────────────────────────────────────────────┐           │
│   │         Stencil Web Components (TypeScript)          │           │
│   │                                                      │           │
│   │  app-root ──┬── ff-navbar                           │           │
│   │             ├── ff-bestiary ──── ff-creature-card   │           │
│   │             │                └── ff-dissolve (HOC)  │           │
│   │             └── ff-party-manager                    │           │
│   │                  ├── ff-character-card              │           │
│   │                  ├── ff-modal-form                  │           │
│   │                  └── ff-dissolve (HOC)              │           │
│   │                                                      │           │
│   │   utils/api.ts ──────── HTTP fetch → /api/*         │           │
│   │   utils/dissolve.ts ─── Canvas + Simplex Noise      │           │
│   │   utils/creature-sprites.ts ── SVG inline pixel art │           │
│   └──────────────────────────────────────────────────────┘           │
└─────────────────────────────┬────────────────────────────────────────┘
                              │  HTTP/JSON (port 3333 → nginx)
                              │  nginx proxy_pass /api → backend:9000
┌─────────────────────────────▼────────────────────────────────────────┐
│                    BACKEND (Play Framework / Scala)                  │
│                                                                      │
│   Router (conf/routes)                                               │
│     └── Controllers (CreatureController, CharacterController,        │
│                       PartyController, HealthController)             │
│           └── Repositories (CreatureRepository, CharacterRepository, │
│                              PartyRepository)                        │
│                 └── Anorm SQL → SQLite (crystal.db)                  │
│                                                                      │
│   JSON: Play JSON (Reads/Writes macros)                              │
│   Async: Play's ExecutionContext (Future-based)                      │
└─────────────────────────────┬────────────────────────────────────────┘
                              │  JDBC / Anorm
┌─────────────────────────────▼────────────────────────────────────────┐
│                    SQLite (crystal.db)                               │
│                                                                      │
│  Tables: creatures · characters · party_members                      │
│  Volume: Docker named volume `sqlite_data` → /data/crystal.db        │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 2. Decisiones de Arquitectura

### 2.1 Frontend: Stencil Web Components

**Decisión:** Usar Stencil.js en lugar de React/Vue/Angular.

**Razones:**
- Genera Web Components nativos que el navegador entiende sin runtime framework
- El enunciado del proyecto pedía componentes reutilizables y temáticos
- La salida compilada es estándar: Custom Elements + Shadow DOM opcional
- TSX familiar para quien viene de React, pero produce JS minimal

**Trade-offs aceptados:**
- Ecosistema más pequeño que React/Vue
- El HMR (hot reload) de Stencil es más lento en proyectos grandes
- Shadow DOM desactivado (`shadow: false`) para facilitar estilos globales del design system

---

### 2.2 Backend: Play Framework (Scala)

**Decisión:** Play Framework 3.0 con Scala, sin ORM complejo.

**Razones:**
- Enunciado del proyecto ya especificaba Play + Scala
- Play es reactivo no-bloqueante por defecto (Akka/Pekko actors)
- Anorm es SQL directo → control total de las queries, sin magia ORM

**Patrón Repository:**
```
Controller → Repository (Anorm) → SQLite
```
Sin capa Service explícita para mantener simplicidad dado el alcance del proyecto. En un proyecto mayor se añadiría Service entre Controller y Repository.

---

### 2.3 Base de Datos: SQLite

**Decisión:** SQLite en lugar de PostgreSQL/MySQL.

**Razones:**
- Cero configuración de servidor de BBDD
- Ideal para proyectos de demostración/evaluación
- Docker volume (`sqlite_data`) persiste los datos entre reinicios
- Un solo fichero (`crystal.db`) facilita backup y portabilidad

**Trade-offs:**
- No apto para escrituras concurrentes elevadas
- En producción real se migraría a PostgreSQL cambiando sólo `DB_URL` y el driver JDBC

**Schema:**
```sql
-- creatures
CREATE TABLE IF NOT EXISTS creatures (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL,
  type        TEXT    NOT NULL,
  hp          INTEGER DEFAULT 0,
  mp          INTEGER DEFAULT 0,
  attack      INTEGER DEFAULT 0,
  defense     INTEGER DEFAULT 0,
  description TEXT    DEFAULT ''
);

-- characters
CREATE TABLE IF NOT EXISTS characters (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  name     TEXT    NOT NULL,
  role     TEXT    NOT NULL,
  level    INTEGER DEFAULT 1,
  hp       INTEGER DEFAULT 100,
  mp       INTEGER DEFAULT 50,
  strength INTEGER DEFAULT 10,
  magic    INTEGER DEFAULT 10
);

-- party_members (vínculo character ↔ slot)
CREATE TABLE IF NOT EXISTS party_members (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  character_id INTEGER NOT NULL REFERENCES characters(id),
  slot         INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 4),
  UNIQUE(slot),
  UNIQUE(character_id)
);
```

---

### 2.4 Efecto Disolución (Fase 4 — Reto Vibe)

**Decisión:** Canvas API 2D con Simplex Noise 2D implementado inline.

**Por qué no Three.js / WebGL:**
- El efecto 2D (pixel grid) no necesita GPU 3D
- Canvas 2D es suficiente para ~2000 partículas a 60fps
- Sin dependencia externa de runtime: el noise está inline en `dissolve.ts` (~80 líneas)

**Por qué no CSS animations:**
- El efecto varía por posición (noise) → no parametrizable en CSS puro
- Requiere snapshot de píxeles del elemento real (HTML2Canvas style)

**Flujo del efecto:**
```
1. dissolveElement(el) llamado
2. getBoundingClientRect() → posición del elemento en ventana
3. Canvas fixed overlay creado sobre <body>
4. Partícula grid: un píxel cada "resolution" px (default 4px)
5. Cada partícula: color de la paleta cristal + phaseStart(noise) + velocidad radial
6. rAF loop: t = (now - start) / duration
7. Para cada partícula: if t >= phaseStart → dibujar con easing
8. El elemento real: opacity: 0 inmediatamente al iniciar
9. Al completar (t >= 1): canvas.remove() → onComplete() callback
```

**Paleta cristalina:**
- `#7ec8e3` Crystal Blue
- `#ffd700` Crystal Gold
- `#b07ee3` Crystal Violet
- `#4caf6e` Crystal Green
- `rgba(255,255,255,0.9)` Sparkle White

---

### 2.5 `ff-dissolve` HOC Pattern

**Decisión:** Componente wrapper (`ff-dissolve`) en lugar de mixin o función directa.

```tsx
<ff-dissolve active={isDeleting} duration={700} onDissolveEnd={afterDelete}>
  <ff-creature-card creature={c} />
</ff-dissolve>
```

**Ventajas:**
- Reutilizable en cualquier contexto sin modificar el componente hijo
- El prop `active` es reactivo (Stencil `@Watch`) → fácil integración
- El evento `dissolveEnd` desacopla la animación de la lógica de negocio (API call)
- `display:contents` en CSS → no afecta el layout del hijo

**Flujo de eliminación:**
```
clic ✕ → startDeleteDissolve(id) → dissolvingIds.add(id)
    → ff-dissolve[active=true] → @Watch dispara → dissolveElement()
    → 700ms animación → onComplete() → dissolveEnd event
    → onDissolveComplete(id) → API DELETE → allCreatures.filter()
```

---

### 2.6 Drag & Drop: HTML5 nativo

**Decisión:** HTML5 Drag and Drop API nativa en lugar de librerías (dnd-kit, react-dnd).

**Razones:**
- Sin dependencia adicional de runtime
- Stencil no tiene un wrapper DnD de primera clase
- Para 4 slots fijos la complejidad es manejable con `onDragStart/DragOver/Drop`

**Trade-offs:**
- Experiencia en móvil limitada (touch events requieren polyfill extra)
- La librería dnd-kit ofrecería mejor accesibilidad y soporte táctil

---

### 2.7 Diseño: Pixel-Remaster Theme

**Sistema de tokens CSS (`app.css` + `pixel-theme.css`):**

```css
:root {
  --ff-font:          'Press Start 2P', monospace;
  --ff-blue-dark:     #0a0e2a;
  --ff-blue-mid:      #1a2147;
  --ff-blue-light:    #2d3a6e;
  --ff-crystal:       #7ec8e3;
  --ff-gold:          #ffd700;
  --ff-white:         #f0f0f0;
  --ff-green:         #4caf6e;
  --ff-red:           #e84c4c;
  --ff-border:        2px solid rgba(240,240,240,0.25);
  --ff-border-inner:  2px solid rgba(126,200,227,0.15);
}
```

**Componentes reutilizables del design system:**
- `.ff-panel` — caja con doble borde
- `.ff-btn` (+ variants `--gold`, `--danger`, `--crystal`, `--ghost`) — botones pixel
- `.ff-stat-bar` — barra de estadísticas animada
- `.ff-badge` — etiqueta de rol/tipo
- `.ff-modal-overlay` — modal con backdrop blur
- `.ff-animate-in` / `.ff-stagger` — animaciones de entrada
- `.ff-loading` / `.ff-empty` / `.ff-error` — estados de UI

---

## 3. Estructura de Datos — Flujo Completo

```
Usuario abre /bestiary
→ ff-bestiary.componentWillLoad()
→ creaturesApi.list() → GET /api/creatures
→ Play Router → CreatureController.list()
→ CreatureRepository.findAll() [Anorm SQL]
→ List[Creature] → Json.toJson → 200 OK
→ allCreatures: Creature[] (state)
→ render() → grid de ff-creature-card

Usuario hace clic en ✕ Delete (criatura id=5)
→ startDeleteDissolve(5)
→ dissolvingIds: Set{5}
→ ff-dissolve[active=true] renderiza
→ @Watch onActiveChange → startDissolve()
→ dissolveElement(<article>) → Canvas overlay
→ 700ms partículas cristalinas
→ onComplete() → dissolveEnd event
→ onDissolveComplete(5)
→ creaturesApi.delete(5) → DELETE /api/creatures/5
→ CreatureController.delete(5)
→ CreatureRepository.delete(5) [Anorm]
→ 204 No Content
→ allCreatures = allCreatures.filter(c => c.id !== 5)
→ re-render sin la criatura 5
```

---

## 4. Docker Setup

```
docker-compose.yml
├── backend  (./backend/Dockerfile)
│   ├── FROM eclipse-temurin:17-jdk-alpine
│   ├── COPY sbt wrapper + build.sbt
│   ├── RUN sbt stage  (compila y genera binario)
│   └── CMD ./target/universal/stage/bin/backend -Ddb.url=...
│
└── frontend (./frontend/Dockerfile)
    ├── Stage 1 — Builder (node:20-alpine)
    │   ├── npm ci
    │   └── npm run build → /frontend/www/
    └── Stage 2 — Server (nginx:alpine)
        ├── COPY www/ → /usr/share/nginx/html/
        └── COPY nginx.conf → /etc/nginx/conf.d/default.conf
            (proxy_pass /api → backend:9000)
```

**Healthcheck del backend:**
```yaml
healthcheck:
  test: wget -qO- http://localhost:9000/health
  interval: 30s
  start_period: 90s   # SBT startup time
```

El frontend tiene `depends_on: backend: condition: service_healthy` → nginx solo arranca cuando el backend responde.

---

## 5. Accesibilidad (WCAG 2.1 AA)

| Criterio | Implementación |
|----------|---------------|
| **1.3.1** Info & Relationships | ARIA roles (`role="main"`, `role="list"`, `role="progressbar"`, `role="alert"`) |
| **1.4.3** Contrast (minimum) | Todos los textos: ratio ≥ 4.5:1 (verificado: gold ≥ 12.7:1, crystal ≥ 8.4:1) |
| **2.1.1** Keyboard | Todos los interactivos focusable; tab order natural |
| **2.4.1** Bypass Blocks | Skip-link `href="#main-content"` visible en Tab |
| **2.4.7** Focus Visible | `focus-visible` ring dorado 2px + glow |
| **2.4.11** Focus Appearance | ring ≥ 2px + área ≥ perimeter × 2 (satisfecho) |
| **3.1.1** Language of Page | `<html lang="en">` |
| **REQ** Reduced Motion | `@media (prefers-reduced-motion:reduce)` → 0.01ms durations |

---

## 6. Testing Strategy

| Capa | Herramienta | Cobertura |
|------|-------------|-----------|
| Backend unitario | ScalaTest + scalatestplus-play | Repositories, Controllers |
| Frontend E2E | Playwright | Bestiary CRUD, Party Manager, Navbar, A11y |
| Manual | Browser DevTools | Dissolve effect, Drag & Drop, responsive |

**Tests E2E (`e2e/crystal-bestiary.spec.ts`):**
- 15 tests en 4 suites
- Targets: Chrome, Firefox, Mobile Chrome (Pixel 5)
- HTML reporter generado en `playwright-report/`

---

## 7. Posibles Mejoras Futuras

| Área | Mejora |
|------|--------|
| Auth | JWT Bearer token para proteger endpoints destructivos |
| BBDD | Migrar a PostgreSQL para concurrencia real |
| Search | Elasticsearch para búsqueda full-text de criaturas |
| Audio | SFX: sonido de cristal al disolver (Web Audio API) |
| Móvil | Soporte touch para drag & drop (pointer events polyfill) |
| i18n | Textos en JSON por idioma (ES/EN/JP) |
| CI/CD | GitHub Actions: test → build → push Docker Hub |
| PWA | Service Worker + manifest → instalable como app |

---

*Generado: 2026-02-25 — Crystal Bestiary & Party Manager*
