# 📡 API Reference — Crystal Bestiary & Party Manager

> Base URL (Docker): `http://localhost:9000`  
> Base URL (via nginx proxy): `http://localhost:3333/api`  
> Todos los endpoints devuelven `Content-Type: application/json`

---

## Autenticación

La API es **pública** en esta versión (no requiere token). En producción se añadiría JWT o API-Key via header `Authorization`.

---

## Recursos

- [Creatures — Criaturas](#creatures)
- [Characters — Personajes](#characters)
- [Party — Equipo activo](#party)
- [Health Check](#health-check)

---

## Creatures

### Modelos

#### Creature

```json
{
  "id":          1,
  "name":        "Ifrit",
  "type":        "Elemental",
  "hp":          850,
  "mp":          450,
  "attack":      95,
  "defense":     60,
  "description": "Lord of flame summoned from the depths of the Fire Crystal."
}
```

| Campo         | Tipo    | Requerido | Descripción                                                  |
|---------------|---------|-----------|--------------------------------------------------------------|
| `id`          | Long    | —         | Auto-generado por la BBDD                                    |
| `name`        | String  | ✅        | Nombre de la criatura (1–100 caracteres)                     |
| `type`        | String  | ✅        | Uno de: `Beast`, `Dragon`, `Elemental`, `Undead`, `Fiend`, `Humanoid`, `Machine` |
| `hp`          | Int     | ❌        | Puntos de vida (≥ 0, default: 0)                             |
| `mp`          | Int     | ❌        | Puntos de magia (≥ 0, default: 0)                            |
| `attack`      | Int     | ❌        | Ataque (≥ 0, default: 0)                                     |
| `defense`     | Int     | ❌        | Defensa (≥ 0, default: 0)                                    |
| `description` | String  | ❌        | Descripción de la criatura (máx. 500 caracteres)             |

---

### `GET /api/creatures`

Lista todas las criaturas ordenadas por ID.

**Respuesta `200 OK`:**
```json
[
  {
    "id": 1, "name": "Ifrit", "type": "Elemental",
    "hp": 850, "mp": 450, "attack": 95, "defense": 60,
    "description": "Lord of flame."
  },
  { "id": 2, "name": "Lich King", "type": "Undead", ... }
]
```

---

### `GET /api/creatures/:id`

Obtiene una criatura por su ID.

**Parámetros de ruta:**

| Parámetro | Tipo | Descripción     |
|-----------|------|-----------------|
| `id`      | Long | ID de la criatura |

**Respuesta `200 OK`:**
```json
{ "id": 1, "name": "Ifrit", "type": "Elemental", "hp": 850, ... }
```

**Respuesta `404 Not Found`:**
```json
{ "error": "Creature not found" }
```

---

### `POST /api/creatures`

Crea una nueva criatura.

**Request body:**
```json
{
  "name":        "Bahamut",
  "type":        "Dragon",
  "hp":          9999,
  "mp":          9999,
  "attack":      255,
  "defense":     200,
  "description": "The king of dragons."
}
```

**Respuesta `201 Created`:**
```json
{ "id": 42, "name": "Bahamut", "type": "Dragon", "hp": 9999, ... }
```

**Respuesta `400 Bad Request`:**
```json
{ "error": "name is required" }
```

---

### `PUT /api/creatures/:id`

Actualiza una criatura existente. El body debe incluir todos los campos (reemplaza el recurso completo).

**Parámetros de ruta:**

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id`      | Long | ID de la criatura a actualizar |

**Request body:** igual que `POST`.

**Respuesta `200 OK`:**
```json
{ "id": 42, "name": "Bahamut (Ruler)", "type": "Dragon", ... }
```

**Respuesta `404 Not Found`:**
```json
{ "error": "Creature not found" }
```

---

### `DELETE /api/creatures/:id`

Elimina una criatura permanentemente.

**Parámetros de ruta:**

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id`      | Long | ID de la criatura a eliminar |

**Respuesta `204 No Content`** (sin body).

**Respuesta `404 Not Found`:**
```json
{ "error": "Creature not found" }
```

---

## Characters

### Modelos

#### Character

```json
{
  "id":       1,
  "name":     "Rydia",
  "role":     "Mage",
  "level":    8,
  "hp":       220,
  "mp":       480,
  "strength": 12,
  "magic":    95
}
```

| Campo      | Tipo   | Requerido | Descripción                                                      |
|------------|--------|-----------|------------------------------------------------------------------|
| `id`       | Long   | —         | Auto-generado                                                    |
| `name`     | String | ✅        | Nombre del personaje                                             |
| `role`     | String | ✅        | Uno de: `Warrior`, `Mage`, `Healer`, `Thief`, `Summoner`       |
| `level`    | Int    | ❌        | Nivel (1–99, default: 1)                                         |
| `hp`       | Int    | ❌        | Puntos de vida (≥ 0, default: 100)                               |
| `mp`       | Int    | ❌        | Puntos de magia (≥ 0, default: 50)                               |
| `strength` | Int    | ❌        | Fuerza física (≥ 0, default: 10)                                 |
| `magic`    | Int    | ❌        | Poder mágico (≥ 0, default: 10)                                  |

---

### `GET /api/characters`

Lista todos los personajes reclutados.

**Respuesta `200 OK`:**
```json
[
  { "id": 1, "name": "Rydia", "role": "Mage", "level": 8, ... },
  { "id": 2, "name": "Cecil", "role": "Warrior", "level": 10, ... }
]
```

---

### `GET /api/characters/:id`

Obtiene un personaje por ID.

**Respuesta `200 OK`:** objeto `Character`.  
**Respuesta `404 Not Found`:** `{ "error": "Character not found" }`.

---

### `POST /api/characters`

Recluta (crea) un nuevo personaje.

**Request body:**
```json
{ "name": "Terra", "role": "Summoner", "level": 6, "hp": 200, "mp": 300, "strength": 20, "magic": 85 }
```

**Respuesta `201 Created`:** objeto `Character` con `id`.

---

### `PUT /api/characters/:id`

Actualiza un personaje existente.

**Respuesta `200 OK`:** objeto `Character` actualizado.  
**Respuesta `404 Not Found`:** `{ "error": "Character not found" }`.

---

### `DELETE /api/characters/:id`

Elimina un personaje. Si el personaje está en la party activa, se retira automáticamente.

**Respuesta `204 No Content`.**  
**Respuesta `404 Not Found`.**

---

## Party

Representa los slots del equipo activo (máximo 4). Cada `PartyMember` vincula un `Character` a un slot numerado del 1 al 4.

### Modelos

#### PartyMember

```json
{
  "id":           1,
  "character_id": 2,
  "slot":         3
}
```

| Campo          | Tipo | Requerido | Descripción                              |
|----------------|------|-----------|------------------------------------------|
| `id`           | Long | —         | Auto-generado                            |
| `character_id` | Long | ✅        | ID del personaje asignado                |
| `slot`         | Int  | ✅        | Número de slot: `1`, `2`, `3` o `4`     |

---

### `GET /api/party`

Lista los miembros del equipo activo (0–4 entradas).

**Respuesta `200 OK`:**
```json
[
  { "id": 1, "character_id": 1, "slot": 1 },
  { "id": 2, "character_id": 3, "slot": 2 }
]
```

---

### `POST /api/party`

Añade un personaje a un slot del equipo.

**Request body:**
```json
{ "character_id": 4, "slot": 3 }
```

**Respuesta `201 Created`:**
```json
{ "id": 5, "character_id": 4, "slot": 3 }
```

**Respuesta `400 Bad Request`** (party llena o slot ocupado):
```json
{ "error": "Party is full (max 4 members)" }
```
```json
{ "error": "Slot 3 is already occupied" }
```

---

### `PATCH /api/party/:id/slot`

Mueve un miembro del equipo a un slot diferente.

**Parámetros de ruta:**

| Parámetro | Tipo | Descripción              |
|-----------|------|--------------------------|
| `id`      | Long | ID del `PartyMember`     |

**Request body:**
```json
{ "slot": 2 }
```

**Respuesta `200 OK`:**
```json
{ "id": 5, "character_id": 4, "slot": 2 }
```

**Respuesta `400 Bad Request`** (slot destino ocupado):
```json
{ "error": "Slot 2 is already occupied" }
```

**Respuesta `404 Not Found`:**
```json
{ "error": "Party member not found" }
```

---

### `DELETE /api/party/:id`

Retira un miembro del equipo activo (no elimina el personaje).

**Parámetros de ruta:**

| Parámetro | Tipo | Descripción           |
|-----------|------|-----------------------|
| `id`      | Long | ID del `PartyMember`  |

**Respuesta `204 No Content`.**

---

## Health Check

### `GET /health`

Endpoint de health-check para Docker y monitorización.

**Respuesta `200 OK`:**
```json
{ "status": "ok", "service": "crystal-bestiary-backend" }
```

---

## Códigos de Error Comunes

| Código HTTP | Significado                                        |
|-------------|----------------------------------------------------|
| `200 OK`    | Operación exitosa con cuerpo JSON                  |
| `201 Created`| Recurso creado, incluye el objeto nuevo en el body |
| `204 No Content`| Operación exitosa sin cuerpo (DELETE)          |
| `400 Bad Request`| Validación fallida — `{ "error": "mensaje" }` |
| `404 Not Found`| Recurso no encontrado — `{ "error": "mensaje" }` |
| `500 Internal Server Error`| Error inesperado del servidor         |

---

## Ejemplos con curl

```bash
# Listar criaturas
curl http://localhost:9000/api/creatures

# Crear criatura
curl -X POST http://localhost:9000/api/creatures \
  -H "Content-Type: application/json" \
  -d '{"name":"Tonberry","type":"Fiend","hp":500,"mp":100,"attack":255,"defense":80}'

# Actualizar criatura
curl -X PUT http://localhost:9000/api/creatures/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Tonberry King","type":"Fiend","hp":9999,"mp":500,"attack":255,"defense":100}'

# Eliminar criatura
curl -X DELETE http://localhost:9000/api/creatures/1

# Ver equipo activo
curl http://localhost:9000/api/party

# Añadir personaje al equipo (slot 1)
curl -X POST http://localhost:9000/api/party \
  -H "Content-Type: application/json" \
  -d '{"character_id":1,"slot":1}'

# Mover miembro al slot 3
curl -X PATCH http://localhost:9000/api/party/1/slot \
  -H "Content-Type: application/json" \
  -d '{"slot":3}'

# Retirar del equipo
curl -X DELETE http://localhost:9000/api/party/1
```

---

*Documentación generada: 2026-02-25 — Crystal Bestiary API v1.0*
