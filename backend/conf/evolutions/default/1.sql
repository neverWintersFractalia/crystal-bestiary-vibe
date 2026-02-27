-- !Ups

CREATE TABLE IF NOT EXISTS creatures (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    type        TEXT    NOT NULL,
    hp          INTEGER NOT NULL DEFAULT 100,
    mp          INTEGER NOT NULL DEFAULT 50,
    attack      INTEGER NOT NULL DEFAULT 10,
    defense     INTEGER NOT NULL DEFAULT 10,
    description TEXT,
    sprite_url  TEXT,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS characters (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    role        TEXT    NOT NULL,
    level       INTEGER NOT NULL DEFAULT 1,
    hp          INTEGER NOT NULL DEFAULT 200,
    mp          INTEGER NOT NULL DEFAULT 80,
    strength    INTEGER NOT NULL DEFAULT 10,
    magic       INTEGER NOT NULL DEFAULT 10,
    sprite_url  TEXT,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS party (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    character_id INTEGER NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
    slot         INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 4),
    is_active    INTEGER NOT NULL DEFAULT 1,
    UNIQUE(slot, is_active)
);

-- !Downs

DROP TABLE IF EXISTS party;
DROP TABLE IF EXISTS characters;
DROP TABLE IF EXISTS creatures;
