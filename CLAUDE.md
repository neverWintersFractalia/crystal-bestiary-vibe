# CLAUDE.md — Reglas del Agente para Crystal Bestiary & Party Manager

## Regla: Registro de Prompts

**Cada vez que el usuario envíe un prompt en este proyecto, debes registrarlo en `PROMPT_LOG.md` siguiendo este formato:**

```
## [YYYY-MM-DD HH:MM] — <Título breve del prompt>

**Prompt:**
> <Texto completo del prompt del usuario>

**Acción tomada:**
<Resumen en 1-3 líneas de lo que se ejecutó o respondió>

---
```

### Reglas de formato

- La fecha/hora usa el timezone local del sistema (o UTC si no está disponible).
- El título breve es un resumen de máximo 8 palabras del contenido del prompt.
- Si el prompt genera archivos nuevos, listarlos con su ruta relativa.
- Si el prompt es una consulta sin cambios en el código, marcar como `[CONSULTA]`.
- Si el prompt produce un error, añadir una línea `**Error:** <descripción>`.
- No omitir ningún prompt, incluso los de una sola palabra.

### Cuándo registrar

Registrar en `PROMPT_LOG.md` **inmediatamente antes** de comenzar a ejecutar el trabajo del prompt, usando la herramienta Write o Edit según corresponda.

---

## Convenciones del Proyecto

- Mantener el archivo `PLAN.md` actualizado: marcar tareas completadas con `[x]` al terminarlas.
- Nunca comprometer archivos `.db` (la base de datos SQLite) al control de versiones.
- El backend corre en puerto **9000**, el frontend en **3333** durante desarrollo.
- Todo endpoint REST devuelve `Content-Type: application/json`.
- El efecto de disolución es obligatorio en cualquier acción DELETE que afecte el DOM.
