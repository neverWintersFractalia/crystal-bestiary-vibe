import org.scalatest.matchers.must.Matchers
import org.scalatest.wordspec.AnyWordSpec
import models.{Character, PartyMember}
import services.PartyService

// ── In-memory stubs ───────────────────────────────────────────────────────────
class StubPartyRepo extends repositories.PartyRepository(null) {
  private var store: Map[Long, PartyMember] = Map.empty
  private var nextId: Long = 1L

  override def countActive(): Long            = store.values.count(_.is_active == 1).toLong
  override def findAll(): List[PartyMember]   = store.values.toList.sortBy(_.slot)
  override def add(p: PartyMember): Long      = { val id = nextId; nextId += 1; store += id -> p.copy(id = Some(id)); id }
  override def move(id: Long, slot: Int): Int = if (store.contains(id)) { store += id -> store(id).copy(slot = slot); 1 } else 0
  override def remove(id: Long): Int          = if (store.contains(id)) { store -= id; 1 } else 0
}

class StubCharRepo extends repositories.CharacterRepository(null) {
  private val store: Map[Long, Character] = Map(
    1L -> Character(Some(1L), "Terra",  "Mage",    5, 300, 200, 20, 60),
    2L -> Character(Some(2L), "Cloud",  "Warrior", 7, 500, 100, 80, 20),
    3L -> Character(Some(3L), "Yuna",   "Healer",  6, 250, 300, 15, 70),
    4L -> Character(Some(4L), "Locke",  "Thief",   5, 280, 120, 50, 30),
    5L -> Character(Some(5L), "Rydia",  "Summoner",4, 200, 400, 10, 90),
  )
  override def findById(id: Long): Option[Character] = store.get(id)
}

class PartyServiceSpec extends AnyWordSpec with Matchers {

  def makeService(): PartyService = new PartyService(new StubPartyRepo(), new StubCharRepo())

  val member1 = PartyMember(None, character_id = 1L, slot = 1)
  val member2 = PartyMember(None, character_id = 2L, slot = 2)
  val member3 = PartyMember(None, character_id = 3L, slot = 3)
  val member4 = PartyMember(None, character_id = 4L, slot = 4)

  "PartyService.addToParty" should {

    "add first member successfully" in {
      val svc = makeService()
      svc.addToParty(member1) match {
        case Right(m) => m.id mustBe Some(1L)
        case Left(e)  => fail(e)
      }
    }

    "add up to 4 members successfully" in {
      val svc = makeService()
      svc.addToParty(member1).isRight mustBe true
      svc.addToParty(member2).isRight mustBe true
      svc.addToParty(member3).isRight mustBe true
      svc.addToParty(member4).isRight mustBe true
    }

    "reject a 5th member when party is full" in {
      val svc = makeService()
      svc.addToParty(member1).isRight mustBe true
      svc.addToParty(member2).isRight mustBe true
      svc.addToParty(member3).isRight mustBe true
      svc.addToParty(member4).isRight mustBe true
      val fifth = PartyMember(None, character_id = 5L, slot = 1)
      // Slot 1 is occupied AND party is full — whichever check fires first
      svc.addToParty(fifth).isLeft mustBe true
    }

    "reject duplicate character in party" in {
      val svc = makeService()
      svc.addToParty(member1).isRight mustBe true
      svc.addToParty(member1.copy(slot = 2)) mustBe Left("Character is already in the party")
    }

    "reject occupied slot" in {
      val svc = makeService()
      svc.addToParty(member1).isRight mustBe true
      svc.addToParty(member2.copy(slot = 1)) mustBe Left("Slot 1 is already occupied")
    }

    "reject slot out of range 0" in {
      val svc = makeService()
      svc.addToParty(member1.copy(slot = 0)) mustBe Left("Slot must be between 1 and 4, got 0")
    }

    "reject slot out of range 5" in {
      val svc = makeService()
      svc.addToParty(member1.copy(slot = 5)) mustBe Left("Slot must be between 1 and 4, got 5")
    }

    "reject unknown character id" in {
      val svc = makeService()
      svc.addToParty(member1.copy(character_id = 999L)) mustBe Left("Character with id=999 not found")
    }
  }

  "PartyService.moveToSlot" should {

    "move a member to a free slot" in {
      val svc = makeService()
      svc.addToParty(member1).isRight mustBe true
      svc.moveToSlot(1L, 3) match {
        case Right(m) => m.slot mustBe 3
        case Left(e)  => fail(e)
      }
    }

    "reject invalid slot" in {
      val svc = makeService()
      svc.addToParty(member1).isRight mustBe true
      svc.moveToSlot(1L, 0).isLeft mustBe true
    }

    "return Left for non-existent member" in {
      val svc = makeService()
      svc.moveToSlot(999L, 2).isLeft mustBe true
    }
  }

  "PartyService.removeFromParty" should {

    "remove an existing member" in {
      val svc = makeService()
      svc.addToParty(member1).isRight mustBe true
      svc.removeFromParty(1L) mustBe Right(())
      svc.listParty().length mustBe 0
    }

    "return Left for non-existent member" in {
      val svc = makeService()
      svc.removeFromParty(42L).isLeft mustBe true
    }
  }

  "PartyService.listParty" should {

    "return empty list when no members" in {
      makeService().listParty() mustBe List.empty
    }

    "return members ordered by slot" in {
      val svc = makeService()
      svc.addToParty(member2).isRight mustBe true
      svc.addToParty(member1).isRight mustBe true
      val party = svc.listParty()
      party.map(_.slot) mustBe List(1, 2)
    }
  }
}
