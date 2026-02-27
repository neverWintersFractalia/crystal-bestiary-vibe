package repositories

import anorm._
import anorm.SqlParser._
import models.Creature
import play.api.db.Database

import javax.inject.{Inject, Singleton}

@Singleton
class CreatureRepository @Inject()(db: Database) {

  private val parser: RowParser[Creature] = {
    get[Option[Long]]("id") ~
    get[String]("name") ~
    get[String]("type") ~
    get[Int]("hp") ~
    get[Int]("mp") ~
    get[Int]("attack") ~
    get[Int]("defense") ~
    get[Option[String]]("description") ~
    get[Option[String]]("sprite_url") map {
      case id ~ name ~ t ~ hp ~ mp ~ attack ~ defense ~ desc ~ sprite =>
        Creature(id, name, t, hp, mp, attack, defense, desc, sprite)
    }
  }

  def findAll(): List[Creature] = db.withConnection { implicit conn =>
    SQL"SELECT * FROM creatures ORDER BY id DESC".as(parser.*)
  }

  def findById(id: Long): Option[Creature] = db.withConnection { implicit conn =>
    SQL"SELECT * FROM creatures WHERE id = $id".as(parser.singleOpt)
  }

  def create(c: Creature): Long = db.withConnection { implicit conn =>
    SQL("""INSERT INTO creatures (name, type, hp, mp, attack, defense, description, sprite_url)
           VALUES ({name},{type},{hp},{mp},{attack},{defense},{desc},{sprite})""")
      .on("name" -> c.name, "type" -> c.`type`, "hp" -> c.hp, "mp" -> c.mp,
          "attack" -> c.attack, "defense" -> c.defense, "desc" -> c.description,
          "sprite" -> c.sprite_url)
      .executeInsert(scalar[Long].single)
  }

  def update(id: Long, c: Creature): Int = db.withConnection { implicit conn =>
    SQL("""UPDATE creatures SET name={name}, type={type}, hp={hp}, mp={mp},
           attack={attack}, defense={defense}, description={desc}, sprite_url={sprite}
           WHERE id={id}""")
      .on("id" -> id, "name" -> c.name, "type" -> c.`type`, "hp" -> c.hp, "mp" -> c.mp,
          "attack" -> c.attack, "defense" -> c.defense, "desc" -> c.description,
          "sprite" -> c.sprite_url)
      .executeUpdate()
  }

  def delete(id: Long): Int = db.withConnection { implicit conn =>
    SQL"DELETE FROM creatures WHERE id = $id".executeUpdate()
  }
}
