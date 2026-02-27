package services

import models.{Character, PartyMember}
import repositories.{CharacterRepository, PartyRepository}

import javax.inject.{Inject, Singleton}
import scala.util.{Failure, Success, Try}

@Singleton
class PartyService @Inject()(
  partyRepo:     PartyRepository,
  characterRepo: CharacterRepository
) {

  val MAX_PARTY_SIZE = 4
  val VALID_SLOTS    = 1 to 4

  def listParty(): List[PartyMember] = partyRepo.findAll()

  def addToParty(p: PartyMember): Either[String, PartyMember] = {
    // Validate slot number
    if (!VALID_SLOTS.contains(p.slot))
      return Left(s"Slot must be between 1 and 4, got ${p.slot}")

    // Validate character exists
    characterRepo.findById(p.character_id) match {
      case None => return Left(s"Character with id=${p.character_id} not found")
      case _    => // ok
    }

    // Enforce max party size
    if (partyRepo.countActive() >= MAX_PARTY_SIZE)
      return Left(s"Party is full (maximum $MAX_PARTY_SIZE active members)")

    // Check slot is not already occupied
    val currentParty = partyRepo.findAll()
    if (currentParty.exists(m => m.slot == p.slot && m.is_active == 1))
      return Left(s"Slot ${p.slot} is already occupied")

    // Check character is not already in party
    if (currentParty.exists(_.character_id == p.character_id))
      return Left(s"Character is already in the party")

    Try(partyRepo.add(p)) match {
      case Success(id) => Right(p.copy(id = Some(id)))
      case Failure(ex) => Left(s"Failed to add to party: ${ex.getMessage}")
    }
  }

  def moveToSlot(id: Long, slot: Int): Either[String, PartyMember] = {
    if (!VALID_SLOTS.contains(slot))
      return Left(s"Slot must be between 1 and 4, got $slot")

    // Check destination slot is free
    val currentParty = partyRepo.findAll()
    if (currentParty.exists(m => m.slot == slot && m.id != Some(id) && m.is_active == 1))
      return Left(s"Slot $slot is already occupied")

    Try(partyRepo.move(id, slot)) match {
      case Success(rows) if rows > 0 =>
        currentParty.find(_.id == Some(id))
          .map(m => Right(m.copy(slot = slot)))
          .getOrElse(Left(s"Party member $id not found"))
      case Success(_)  => Left(s"Party member with id=$id not found")
      case Failure(ex) => Left(s"Failed to move party member: ${ex.getMessage}")
    }
  }

  def removeFromParty(id: Long): Either[String, Unit] =
    Try(partyRepo.remove(id)) match {
      case Success(rows) if rows > 0 => Right(())
      case Success(_)                => Left(s"Party member with id=$id not found")
      case Failure(ex)               => Left(s"Failed to remove from party: ${ex.getMessage}")
    }
}
