package services

import models.PartySlot
import repositories.PartySlotRepository
import javax.inject._

@Singleton
class PartySlotService @Inject()(repo: PartySlotRepository) {

  val VALID_CLASSES: Set[String] = Set("warrior", "ninja", "red_mage", "white_mage", "master")

  def getParty(): List[PartySlot] = repo.findAll()

  def setSlot(slot: Int, className: String): Either[String, PartySlot] = {
    if (slot < 1 || slot > 4)
      return Left(s"Invalid slot: $slot. Must be between 1 and 4.")
    if (!VALID_CLASSES.contains(className))
      return Left(s"Invalid class: $className.")

    val existing = repo.findAll()
    val duplicate = existing.find(p => p.class_name == className && p.slot != slot)
    if (duplicate.isDefined)
      return Left(s"Class $className is already in the party.")

    repo.upsert(slot, className)
    val updated = repo.findAll().find(_.slot == slot)
    Right(updated.getOrElse(PartySlot(None, slot, className)))
  }

  def removeSlot(slot: Int): Boolean = repo.remove(slot) > 0

  def clearParty(): Unit = repo.clear()
}
