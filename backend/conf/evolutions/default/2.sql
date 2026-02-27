-- !Ups
CREATE TABLE IF NOT EXISTS party_slots (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    slot       INTEGER NOT NULL UNIQUE CHECK(slot BETWEEN 1 AND 4),
    class_name TEXT    NOT NULL
);

-- !Downs
DROP TABLE IF EXISTS party_slots;
