# Plan de implementación — Pantalla de Batalla

## 1. Resumen de requisitos

| Requisito | Detalle |
|-----------|---------|
| **Parámetros de héroes** | Únicos por miembro, mismos que criaturas: HP, MP, Attack, Defense |
| **HP héroes** | Máximo 1000 para todos |
| **Resto de stats héroes** | Aleatorios por héroe al iniciar batalla |
| **Layout** | Héroes a la izquierda, criaturas a la derecha |
| **Stats en UI** | Encima del sprite (héroes y criaturas) |
| **Sprites héroes** | Sufijo `_attack` (ej. `warrior_attack.gif`) — ya en uso |
| **Criaturas por batalla** | 4 criaturas elegidas al azar |
| **Tipo de batalla** | Automática por turnos |
| **Al finalizar** | Volver a pantalla Party tras 3 segundos |
| **Efecto al morir** | Al morir un héroe o una criatura: efecto visual de disolución (fade-out con ruido) en su sprite y luego desaparecer |
| **Background** | Cada batalla usa un fondo aleatorio con imágenes de `src/assets/background` |

---

## 2. Modelos de datos para la batalla

### 2.1 Frontend — Tipos (sin cambios en backend de personajes)

- **BattleHero** (solo en memoria durante la batalla):
  - `slot: number` (1–4)
  - `class_name: string` (warrior, ninja, red_mage, white_mage, master)
  - `hp: number` (máx 1000, actual durante batalla)
  - `mp: number` (aleatorio al inicio, p. ej. 50–200)
  - `attack: number` (aleatorio, p. ej. 20–80)
  - `defense: number` (aleatorio, p. ej. 10–50)
  - `maxHp: number` (1000)

- **BattleCreature** (copia de una criatura con HP actual):
  - Datos de `Creature`: id, name, type, hp, mp, attack, defense, sprite_url
  - `currentHp: number` (empieza = creature.hp, se reduce en batalla)

No es necesario añadir campos nuevos a la tabla `characters` ni a `party_slots`: los stats de batalla se generan solo al entrar en batalla.

### 2.2 Generación de stats de héroes al iniciar batalla

- Por cada `PartySlot` (1–4) con `class_name`:
  - `hp = maxHp = 1000`
  - `mp = random(50, 200)` (o rango definido)
  - `attack = random(20, 80)`
  - `defense = random(10, 50)`
- Usar `Math.floor(Math.random() * (max - min + 1)) + min` para valores enteros.

---

## 3. Obtención de datos al entrar en batalla

1. **Party**: `partySlotsApi.list()` → hasta 4 slots con `class_name`.
2. **Criaturas**: `creaturesApi.list()` → mezclar array (Fisher–Yates) y tomar 4. Si hay menos de 4 criaturas, usar todas.
3. **BattleHeroes**: crear uno por cada slot con stats como en §2.2.
4. **BattleCreatures**: para cada criatura elegida, `currentHp = creature.hp`, resto de campos de la criatura.

---

## 4. Layout de la pantalla (ff-battle)

- **Estructura**:
  - Título / estado de batalla (ej. "BATTLE" / "Victory" / "Defeat").
  - Contenedor principal en dos columnas:
    - **Izquierda**: `.ff-battle__side ff-battle__heroes` — lista de héroes (hasta 4).
    - **Derecha**: `.ff-battle__side ff-battle__creatures` — lista de criaturas (4).
  - Cada unidad (héroe o criatura): bloque con **stats encima** (HP, MP, ATK, DEF) y **sprite debajo** (mismo tamaño aproximado para ambos bandos).
  - Pie: botón "Back to Party" (por si se quiere salir antes) y/o mensaje de fin de batalla.

- **Stats encima del sprite**:
  - Una fila o mini-panel con: HP (actual/máx), MP, ATK, DEF.
  - Estilo acorde al tema pixel (fuente pequeña, bordes dobles si aplica).

- **Sprites**:
  - Héroes: `<img src={/assets/party/${class_name}_attack.gif} />` (ya existente).
  - Criaturas: si `sprite_url` existe (data URL o URL), `<img src={sprite_url} />`; si no, usar SVG/fallback por `type` (p. ej. desde `creature-sprites.ts` o imagen por defecto).

- **Background aleatorio** (ver §4.1):
  - El contenedor principal de la batalla (`.ff-battle` o un wrapper) tiene `background-image` apuntando a una imagen elegida al azar de `src/assets/background` en cada nueva batalla.

### 4.1 Background de batalla aleatorio

- **Origen**: imágenes en `frontend/src/assets/background/` (p. ej. `bg1.png`, `bg2.png`, …).
- **Copiar al build**: en `stencil.config.ts`, añadir en `copy` algo como `{ src: 'assets/background/**', dest: 'assets/background' }` para que las imágenes estén en `www/assets/background/` (o la ruta que use el build).
- **Al iniciar batalla**: construir lista de nombres de archivos de background (lista fija en código o importar lista); elegir uno con `list[Math.floor(Math.random() * list.length)]`.
- **Aplicar**: en el contenedor de la pantalla de batalla, `style={{ backgroundImage: `url(/assets/background/${filename})` }}` (o ruta relativa según configuración). Ajustar `background-size`, `background-position` para cubrir/centrar.

### 4.2 Efecto de disolución al morir (héroe o criatura)

- **Requisito**: cuando un héroe o una criatura pasa a **KO** (`currentHp <= 0`), no quitarlo de golpe; aplicar el **efecto de disolución** (fade-out con ruido) sobre su sprite y, al terminar la animación, hacerlo desaparecer.
- **Implementación**:
  - Reutilizar el componente **`ff-dissolve`** ya usado en Bestiary y Party Manager (mismo efecto de cristal/ruido).
  - Por cada unidad (héroe o criatura) en el layout, envolver **solo el bloque del sprite** (no los stats) en un `<ff-dissolve>`.
  - Estado por unidad: además de KO, mantener un flag `dissolving: boolean`. Cuando `currentHp` pasa a 0:
    1. Marcar la unidad como `dissolving: true` (o añadir su id/slot a un `Set` de “en disolución”).
    2. En el render, para esa unidad, pasar `active={true}` a `ff-dissolve` (y opcionalmente `duration={700}` como en el resto de la app).
    3. Escuchar el evento `onDissolveEnd` del `ff-dissolve`; en el handler, marcar la unidad como eliminada del render (p. ej. quitarla de la lista de “vivos” o marcar `removed: true`) para que desaparezca del DOM.
  - Así, al morir se reproduce la disolución en el sprite y luego el personaje/criatura desaparece.
- **Orden**: la animación puede ejecutarse en paralelo para varias unidades si varias mueren en la misma ronda; cada una con su propio `ff-dissolve` y su propio `onDissolveEnd`.

---

## 5. Lógica de batalla automática por turnos

### 5.1 Orden de turnos

- Opción simple: **todos los héroes actúan primero, luego todas las criaturas** (o al revés). Alternativa: orden por agilidad (si no hay stat agilidad, mantener orden fijo).
- Cada “ronda”: primero procesar todos los héroes vivos, luego todas las criaturas vivas.

### 5.2 Regla de un turno (un atacante)

- **Atacante** elige un **objetivo vivo** del bando contrario (aleatorio o el primero con HP > 0).
- **Daño** (fórmula simple):  
  `damage = max(1, atacante.attack - objetivo.defense)`  
  (o `atacante.attack * factor - objetivo.defense`, con factor fijo si se prefiere).
- **Objetivo**: `currentHp = max(0, currentHp - damage)`.
- Si `currentHp === 0`, la unidad queda “KO”: disparar **efecto de disolución** en su sprite (§4.2); al terminar la animación, la unidad desaparece de la vista y deja de actuar y de ser objetivo.

### 5.3 Flujo en el componente

1. **Estado**: `battleHeroes: BattleHero[]`, `battleCreatures: BattleCreature[]`, `phase: 'loading' | 'fighting' | 'victory' | 'defeat'`, `log: string[]` (opcional), `dissolvingHeroSlots: Set<number>`, `dissolvingCreatureIds: Set<number>` (o flags `dissolving` por unidad), `removedHeroSlots: Set<number>`, `removedCreatureIds: Set<number>` para no renderizar ya disueltos. Opcional: `backgroundImage: string` (nombre de archivo de `assets/background`).
2. **Al cargar** (componentWillLoad / componentDidLoad): cargar party + criaturas, generar BattleHeroes y 4 BattleCreatures, poner `phase = 'fighting'`.
3. **Bucle de batalla** (automático):
   - Mientras queden héroes vivos y criaturas vivas:
     - Por cada héroe vivo: elegir criatura viva al azar, aplicar daño, actualizar estado (setState).
     - Por cada criatura viva: elegir héroe vivo al azar, aplicar daño, actualizar estado.
     - Comprobar si todos los héroes están KO → `phase = 'defeat'`; si todas las criaturas KO → `phase = 'victory'`.
4. **Actualización de UI**: cada cambio de estado (daño, KO) debe actualizar `@State()` para que Stencil re-renderice (stats encima de cada sprite, barras de HP si se añaden).
5. **Velocidad**: usar `setTimeout` o `requestAnimationFrame` entre turnos/ataques (p. ej. 400–800 ms por ataque) para que se vea la batalla paso a paso.

### 5.4 Fin de batalla y redirección

- Cuando `phase === 'victory'` o `phase === 'defeat'`:
  - Mostrar mensaje "Victory" / "Defeat" en la UI.
  - Después de **3 segundos** llamar a navegación a Party:
    - `window.dispatchEvent(new CustomEvent('app-navigate', { detail: { path: '/party' } }));`
    - y/o `history.push('/party')` si se usa el router inyectado.
- Opcional: mantener el botón "Back to Party" visible durante y después de la batalla.

---

## 6. Tareas de implementación (checklist)

### Backend (opcional)

- [ ] **(Opcional)** Endpoint `GET /api/creatures/random?n=4` que devuelva 4 criaturas aleatorias (evita enviar todas al front). Si no se implementa, el front hace shuffle de `creaturesApi.list()` y toma 4.

### Frontend — Tipos y utilidades

- [ ] En `api.ts` o en `ff-battle`: definir interfaces `BattleHero` y `BattleCreature`.
- [ ] Función `createBattleHeroes(partySlots: PartySlot[]): BattleHero[]` (hp=1000, mp/attack/defense random).
- [ ] Función `pickRandomCreatures(creatures: Creature[], n: number): Creature[]` (shuffle + slice).

### Frontend — ff-battle

- [ ] Cargar `partySlotsApi.list()` y `creaturesApi.list()` al entrar en la pantalla.
- [ ] Si no hay slots en party: mostrar mensaje "No heroes in party" y botón volver a Party (comportamiento actual).
- [ ] Si hay party: construir BattleHeroes y 4 BattleCreatures; guardar en estado.
- [ ] Layout: dos columnas (héroes izquierda, criaturas derecha); en cada unidad: stats arriba (HP, MP, ATK, DEF), sprite abajo.
- [ ] Sprites: héroes con `class_name_attack.gif`; criaturas con `sprite_url` o fallback por tipo.
- [ ] Implementar bucle de batalla automático por turnos (héroes actúan, luego criaturas; fórmula de daño; actualizar currentHp y KO).
- [ ] Mostrar fase: fighting / victory / defeat; al terminar, esperar 3 s y redirigir a `/party` (evento `app-navigate` o `history.push`).
- [ ] **Efecto disolución**: al pasar una unidad a KO, marcar como “dissolving”, envolver su sprite en `ff-dissolve` con `active={true}`; en `onDissolveEnd` marcarla como removida para que desaparezca del DOM.
- [ ] **Background aleatorio**: al iniciar batalla, elegir una imagen al azar de `src/assets/background`; configurar `stencil.config.ts` para copiar `assets/background` al build; aplicar como `background-image` del contenedor de la batalla.
- [ ] Estilos en `ff-battle.css`: columnas, bloques de unidad, stats encima del sprite, botón Back, contenedor con background (size/position).

### Integración y navegación

- [ ] Comprobar que desde Party el botón "Start Battle" lleve a `/battle` y que `app-route-view` muestre `ff-battle`.
- [ ] Comprobar que al finalizar la batalla (3 s) se vuelva a `/party` correctamente.

---

## 7. Fórmula de daño (referencia)

```ts
function dealDamage(attacker: { attack: number }, defender: { defense: number }): number {
  const raw = attacker.attack - defender.defense;
  return Math.max(1, raw); // mínimo 1 de daño
}
```

Ajustar si se quiere daño porcentual o multiplicadores (ej. críticos).

---

## 8. Orden sugerido de desarrollo

1. Tipos `BattleHero` / `BattleCreature` y funciones de creación y shuffle.
2. Layout estático: dos columnas, stats encima, sprites debajo (sin lógica de turnos).
3. Lógica de un turno (un ataque) y actualización de estado.
4. Bucle automático con delay entre ataques.
5. Detección de victoria/derrota y mensaje en UI.
6. Temporizador 3 s y redirección a `/party`.
7. Efecto de disolución al morir: integrar `ff-dissolve` por unidad, estados dissolving/removed.
8. Background aleatorio: copiar `assets/background`, elegir imagen al iniciar batalla, aplicar al contenedor.
9. Ajustes de estilo y manejo de menos de 4 héroes o menos de 4 criaturas.

---

*Documento generado para la implementación de la pantalla de batalla — Crystal Bestiary & Party Manager.*
