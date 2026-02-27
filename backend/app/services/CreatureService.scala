package services

import models.Creature
import repositories.CreatureRepository

import javax.inject.{Inject, Singleton}
import scala.util.{Failure, Success, Try}

@Singleton
class CreatureService @Inject()(repo: CreatureRepository) {

  def listAll(): List[Creature] = repo.findAll()

  def getById(id: Long): Either[String, Creature] =
    repo.findById(id).toRight(s"Creature with id=$id not found")

  def create(c: Creature): Either[String, Creature] =
    validate(c) match {
      case Some(err) => Left(err)
      case None =>
        Try(repo.create(c)) match {
          case Success(id) => Right(c.copy(id = Some(id)))
          case Failure(ex) => Left(s"Failed to create creature: ${ex.getMessage}")
        }
    }

  def update(id: Long, c: Creature): Either[String, Creature] =
    validate(c) match {
      case Some(err) => Left(err)
      case None =>
        Try(repo.update(id, c)) match {
          case Success(rows) if rows > 0 => Right(c.copy(id = Some(id)))
          case Success(_)                => Left(s"Creature with id=$id not found")
          case Failure(ex)               => Left(s"Failed to update creature: ${ex.getMessage}")
        }
    }

  def delete(id: Long): Either[String, Unit] =
    Try(repo.delete(id)) match {
      case Success(rows) if rows > 0 => Right(())
      case Success(_)                => Left(s"Creature with id=$id not found")
      case Failure(ex)               => Left(s"Failed to delete creature: ${ex.getMessage}")
    }

  private def validate(c: Creature): Option[String] = {
    if (c.name.trim.isEmpty)          Some("Name cannot be empty")
    else if (c.`type`.trim.isEmpty)   Some("Type cannot be empty")
    else if (c.hp < 0)                Some("HP must be >= 0")
    else if (c.mp < 0)                Some("MP must be >= 0")
    else if (c.attack < 0)            Some("Attack must be >= 0")
    else if (c.defense < 0)           Some("Defense must be >= 0")
    else                              None
  }
}
