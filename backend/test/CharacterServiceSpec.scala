import org.scalatest.matchers.must.Matchers
import org.scalatest.wordspec.AnyWordSpec
import models.Character
import services.CharacterService

class StubCharacterRepo extends repositories.CharacterRepository(null) {
  private var store: Map[Long, Character] = Map.empty
  private var nextId: Long = 1L

  override def findAll(): List[Character]             = store.values.toList.sortBy(-_.id.getOrElse(0L))
  override def findById(id: Long): Option[Character]  = store.get(id)
  override def create(c: Character): Long             = { val id = nextId; nextId += 1; store += id -> c.copy(id = Some(id)); id }
  override def update(id: Long, c: Character): Int    = if (store.contains(id)) { store += id -> c.copy(id = Some(id)); 1 } else 0
  override def delete(id: Long): Int                  = if (store.contains(id)) { store -= id; 1 } else 0
}

class CharacterServiceSpec extends AnyWordSpec with Matchers {

  def makeService(): CharacterService = new CharacterService(new StubCharacterRepo())

  val validCharacter = Character(None, "Terra", "Mage", level = 5, hp = 300, mp = 200, strength = 20, magic = 60)

  "CharacterService.create" should {

    "return Right with created character and assigned id" in {
      val svc = makeService()
      svc.create(validCharacter) match {
        case Right(c) =>
          c.id mustBe Some(1L)
          c.name mustBe "Terra"
          c.role mustBe "Mage"
        case Left(err) => fail(err)
      }
    }

    "reject blank name" in {
      makeService().create(validCharacter.copy(name = "")) mustBe Left("Name cannot be empty")
    }

    "reject invalid role" in {
      makeService().create(validCharacter.copy(role = "Ninja")) match {
        case Left(msg) => msg must include("Role must be one of")
        case Right(_)  => fail("Expected Left")
      }
    }

    "accept all valid roles" in {
      val svc = makeService()
      val roles = List("Warrior", "Mage", "Healer", "Thief", "Summoner")
      roles.foreach { role =>
        svc.create(validCharacter.copy(role = role)).isRight mustBe true
      }
    }

    "reject level less than 1" in {
      makeService().create(validCharacter.copy(level = 0)) mustBe Left("Level must be >= 1")
    }

    "reject negative HP" in {
      makeService().create(validCharacter.copy(hp = -10)) mustBe Left("HP must be >= 0")
    }

    "reject negative magic" in {
      makeService().create(validCharacter.copy(magic = -1)) mustBe Left("Magic must be >= 0")
    }
  }

  "CharacterService.getById" should {

    "return Right when character exists" in {
      val svc = makeService()
      svc.create(validCharacter)
      svc.getById(1L).isRight mustBe true
    }

    "return Left with descriptive message when character not found" in {
      makeService().getById(999L) mustBe Left("Character with id=999 not found")
    }
  }

  "CharacterService.update" should {

    "update name and return Right" in {
      val svc = makeService()
      svc.create(validCharacter)
      svc.update(1L, validCharacter.copy(name = "Celes")) match {
        case Right(c) => c.name mustBe "Celes"
        case Left(e)  => fail(e)
      }
    }

    "return Left when character does not exist" in {
      makeService().update(100L, validCharacter).isLeft mustBe true
    }
  }

  "CharacterService.delete" should {

    "return Right(()) for existing character" in {
      val svc = makeService()
      svc.create(validCharacter)
      svc.delete(1L) mustBe Right(())
    }

    "return Left for non-existent character" in {
      makeService().delete(55L).isLeft mustBe true
    }
  }
}
