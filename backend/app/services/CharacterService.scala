package services

import models.Character
import repositories.CharacterRepository

import javax.inject.{Inject, Singleton}
import scala.util.{Failure, Success, Try}

@Singleton
class CharacterService @Inject()(repo: CharacterRepository) {

  val VALID_ROLES = Set("Warrior", "Mage", "Healer", "Thief", "Summoner")

  def listAll(): List[Character] = repo.findAll()

  def getById(id: Long): Either[String, Character] =
    repo.findById(id).toRight(s"Character with id=$id not found")

  def create(c: Character): Either[String, Character] =
    validate(c) match {
      case Some(err) => Left(err)
      case None =>
        Try(repo.create(c)) match {
          case Success(id) => Right(c.copy(id = Some(id)))
          case Failure(ex) => Left(s"Failed to create character: ${ex.getMessage}")
        }
    }

  def update(id: Long, c: Character): Either[String, Character] =
    validate(c) match {
      case Some(err) => Left(err)
      case None =>
        Try(repo.update(id, c)) match {
          case Success(rows) if rows > 0 => Right(c.copy(id = Some(id)))
          case Success(_)                => Left(s"Character with id=$id not found")
          case Failure(ex)               => Left(s"Failed to update character: ${ex.getMessage}")
        }
    }

  def delete(id: Long): Either[String, Unit] =
    Try(repo.delete(id)) match {
      case Success(rows) if rows > 0 => Right(())
      case Success(_)                => Left(s"Character with id=$id not found")
      case Failure(ex)               => Left(s"Failed to delete character: ${ex.getMessage}")
    }

  private def validate(c: Character): Option[String] = {
    if (c.name.trim.isEmpty)          Some("Name cannot be empty")
    else if (!VALID_ROLES(c.role))    Some(s"Role must be one of: ${VALID_ROLES.mkString(", ")}")
    else if (c.level < 1)             Some("Level must be >= 1")
    else if (c.hp < 0)                Some("HP must be >= 0")
    else if (c.mp < 0)                Some("MP must be >= 0")
    else if (c.strength < 0)          Some("Strength must be >= 0")
    else if (c.magic < 0)             Some("Magic must be >= 0")
    else                              None
  }
}
