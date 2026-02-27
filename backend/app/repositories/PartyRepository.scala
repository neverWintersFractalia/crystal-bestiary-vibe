package repositories

import anorm._
import anorm.SqlParser._
import models.PartyMember
import play.api.db.Database

import javax.inject.{Inject, Singleton}

@Singleton
class PartyRepository @Inject()(db: Database) {

  private val parser: RowParser[PartyMember] = {
    get[Option[Long]]("id") ~
    get[Long]("character_id") ~
    get[Int]("slot") ~
    get[Int]("is_active") map {
      case id ~ cid ~ slot ~ active => PartyMember(id, cid, slot, active)
    }
  }

  def countActive(): Long = db.withConnection { implicit conn =>
    SQL"SELECT COUNT(*) FROM party WHERE is_active = 1".as(scalar[Long].single)
  }

  def findAll(): List[PartyMember] = db.withConnection { implicit conn =>
    SQL"SELECT * FROM party ORDER BY slot ASC".as(parser.*)
  }

  def add(p: PartyMember): Long = db.withConnection { implicit conn =>
    SQL("INSERT INTO party (character_id, slot, is_active) VALUES ({cid},{slot},{active})")
      .on("cid" -> p.character_id, "slot" -> p.slot, "active" -> p.is_active)
      .executeInsert(scalar[Long].single)
  }

  def move(id: Long, slot: Int): Int = db.withConnection { implicit conn =>
    SQL"UPDATE party SET slot = $slot WHERE id = $id".executeUpdate()
  }

  def remove(id: Long): Int = db.withConnection { implicit conn =>
    SQL"DELETE FROM party WHERE id = $id".executeUpdate()
  }
}
