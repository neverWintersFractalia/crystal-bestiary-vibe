package models

import play.api.libs.json._

case class Creature(
  id: Option[Long],
  name: String,
  `type`: String,
  hp: Int = 100,
  mp: Int = 50,
  attack: Int = 10,
  defense: Int = 10,
  description: Option[String] = None,
  sprite_url: Option[String] = None
)

object Creature {
  implicit val format: OFormat[Creature] = Json.format[Creature]
}

case class Character(
  id: Option[Long],
  name: String,
  role: String,
  level: Int = 1,
  hp: Int = 200,
  mp: Int = 80,
  strength: Int = 10,
  magic: Int = 10,
  sprite_url: Option[String] = None
)

object Character {
  implicit val format: OFormat[Character] = Json.format[Character]
}

case class PartyMember(
  id: Option[Long],
  character_id: Long,
  slot: Int,
  is_active: Int = 1
)

object PartyMember {
  implicit val format: OFormat[PartyMember] = Json.format[PartyMember]
}

case class PartySlot(id: Option[Long], slot: Int, class_name: String)

object PartySlot {
  implicit val format: OFormat[PartySlot] = Json.format[PartySlot]
}
