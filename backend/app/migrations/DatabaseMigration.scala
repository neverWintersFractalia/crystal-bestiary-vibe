package migrations

import anorm.SQL
import play.api.db.Database
import play.api.inject.ApplicationLifecycle
import play.api.Logging

import javax.inject.{Inject, Singleton}
import scala.concurrent.Future

/**
 * Runs schema migration on application startup if the creatures table does not exist.
 * Ensures tables exist regardless of Play Evolutions state.
 */
@Singleton
class DatabaseMigration @Inject() (db: Database, lifecycle: ApplicationLifecycle) extends Logging {

  private def tableExists(table: String): Boolean = db.withConnection { implicit conn =>
    val result = SQL(
      """SELECT name FROM sqlite_master WHERE type='table' AND name={name}"""
    ).on("name" -> table).as(anorm.SqlParser.str("name").singleOpt)
    result.isDefined
  }

  private def runMigration(): Unit = db.withConnection { implicit conn =>
    if (tableExists("creatures")) {
      logger.info("Database schema already applied (creatures table exists).")
      return
    }
    logger.info("Applying database schema (migration)...")

    SQL("""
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
      )
    """).execute()

    SQL("""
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
      )
    """).execute()

    SQL("""
      CREATE TABLE IF NOT EXISTS party (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        character_id INTEGER NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
        slot         INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 4),
        is_active    INTEGER NOT NULL DEFAULT 1,
        UNIQUE(slot, is_active)
      )
    """).execute()

    SQL("""
      CREATE TABLE IF NOT EXISTS party_slots (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        slot       INTEGER NOT NULL UNIQUE CHECK(slot BETWEEN 1 AND 4),
        class_name TEXT    NOT NULL
      )
    """).execute()

    logger.info("Database schema applied successfully.")
  }

  runMigration()

  lifecycle.addStopHook(() => Future.successful(()))
}
