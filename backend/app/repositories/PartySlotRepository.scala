package repositories

import anorm._
import anorm.SqlParser._
import play.api.db.Database
import models.PartySlot
import javax.inject._

@Singleton
class PartySlotRepository @Inject()(db: Database) {

  private val parser: RowParser[PartySlot] =
    (get[Option[Long]]("id") ~ get[Int]("slot") ~ get[String]("class_name")).map {
      case id ~ slot ~ className => PartySlot(id, slot, className)
    }

  def findAll(): List[PartySlot] = db.withConnection { implicit conn =>
    SQL("SELECT id, slot, class_name FROM party_slots ORDER BY slot").as(parser.*)
  }

  def upsert(slot: Int, className: String): Unit = db.withConnection { implicit conn =>
    SQL("INSERT OR REPLACE INTO party_slots (slot, class_name) VALUES ({slot}, {className})")
      .on("slot" -> slot, "className" -> className)
      .executeUpdate()
  }

  def remove(slot: Int): Int = db.withConnection { implicit conn =>
    SQL("DELETE FROM party_slots WHERE slot = {slot}")
      .on("slot" -> slot)
      .executeUpdate()
  }

  def clear(): Unit = db.withConnection { implicit conn =>
    SQL("DELETE FROM party_slots").executeUpdate()
  }
}
