package repositories

import anorm._
import anorm.SqlParser._
import models.Character
import play.api.db.Database

import javax.inject.{Inject, Singleton}

@Singleton
class CharacterRepository @Inject()(db: Database) {

  private val parser: RowParser[Character] = {
    get[Option[Long]]("id") ~
    get[String]("name") ~
    get[String]("role") ~
    get[Int]("level") ~
    get[Int]("hp") ~
    get[Int]("mp") ~
    get[Int]("strength") ~
    get[Int]("magic") ~
    get[Option[String]]("sprite_url") map {
      case id ~ name ~ role ~ level ~ hp ~ mp ~ strength ~ magic ~ sprite =>
        Character(id, name, role, level, hp, mp, strength, magic, sprite)
    }
  }

  def findAll(): List[Character] = db.withConnection { implicit conn =>
    SQL"SELECT * FROM characters ORDER BY id DESC".as(parser.*)
  }

  def findById(id: Long): Option[Character] = db.withConnection { implicit conn =>
    SQL"SELECT * FROM characters WHERE id = $id".as(parser.singleOpt)
  }

  def create(c: Character): Long = db.withConnection { implicit conn =>
    SQL("""INSERT INTO characters (name, role, level, hp, mp, strength, magic, sprite_url)
           VALUES ({name},{role},{level},{hp},{mp},{strength},{magic},{sprite})""")
      .on("name" -> c.name, "role" -> c.role, "level" -> c.level, "hp" -> c.hp,
          "mp" -> c.mp, "strength" -> c.strength, "magic" -> c.magic, "sprite" -> c.sprite_url)
      .executeInsert(scalar[Long].single)
  }

  def update(id: Long, c: Character): Int = db.withConnection { implicit conn =>
    SQL("""UPDATE characters SET name={name}, role={role}, level={level}, hp={hp},
           mp={mp}, strength={strength}, magic={magic}, sprite_url={sprite}
           WHERE id={id}""")
      .on("id" -> id, "name" -> c.name, "role" -> c.role, "level" -> c.level,
          "hp" -> c.hp, "mp" -> c.mp, "strength" -> c.strength, "magic" -> c.magic,
          "sprite" -> c.sprite_url)
      .executeUpdate()
  }

  def delete(id: Long): Int = db.withConnection { implicit conn =>
    SQL"DELETE FROM characters WHERE id = $id".executeUpdate()
  }
}
