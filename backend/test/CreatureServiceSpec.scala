import org.scalatest.matchers.must.Matchers
import org.scalatest.wordspec.AnyWordSpec
import models.Creature
import services.CreatureService

// ──────────────────────────────────────────────────────────────
// Stub del repositorio para tests unitarios (sin base de datos)
// ──────────────────────────────────────────────────────────────
class StubCreatureRepo extends repositories.CreatureRepository(null) {
  private var store: Map[Long, Creature] = Map.empty
  private var nextId: Long = 1L

  override def findAll(): List[Creature]             = store.values.toList.sortBy(-_.id.getOrElse(0L))
  override def findById(id: Long): Option[Creature]  = store.get(id)
  override def create(c: Creature): Long             = { val id = nextId; nextId += 1; store += id -> c.copy(id = Some(id)); id }
  override def update(id: Long, c: Creature): Int    = if (store.contains(id)) { store += id -> c.copy(id = Some(id)); 1 } else 0
  override def delete(id: Long): Int                 = if (store.contains(id)) { store -= id; 1 } else 0
}

class CreatureServiceSpec extends AnyWordSpec with Matchers {

  def makeService(): CreatureService = new CreatureService(new StubCreatureRepo())

  val validCreature = Creature(None, "Ifrit", "Elemental", hp = 500, mp = 0, attack = 80, defense = 40)

  "CreatureService.create" should {

    "return Right with the created creature including its new id" in {
      val svc = makeService()
      svc.create(validCreature) match {
        case Right(c) =>
          c.id mustBe Some(1L)
          c.name mustBe "Ifrit"
        case Left(err) => fail(s"Expected Right but got Left($err)")
      }
    }

    "return Left when name is blank" in {
      val svc = makeService()
      svc.create(validCreature.copy(name = "  ")) mustBe Left("Name cannot be empty")
    }

    "return Left when type is blank" in {
      val svc = makeService()
      svc.create(validCreature.copy(`type` = "")) mustBe Left("Type cannot be empty")
    }

    "return Left when HP is negative" in {
      val svc = makeService()
      svc.create(validCreature.copy(hp = -1)) mustBe Left("HP must be >= 0")
    }
  }

  "CreatureService.getById" should {

    "return Right when creature exists" in {
      val svc = makeService()
      svc.create(validCreature)
      svc.getById(1L).isRight mustBe true
    }

    "return Left when creature does not exist" in {
      val svc = makeService()
      svc.getById(999L) mustBe Left("Creature with id=999 not found")
    }
  }

  "CreatureService.update" should {

    "return Right with updated data" in {
      val svc = makeService()
      svc.create(validCreature)
      val updated = validCreature.copy(name = "Shiva")
      svc.update(1L, updated) match {
        case Right(c) => c.name mustBe "Shiva"
        case Left(e)  => fail(e)
      }
    }

    "return Left when creature does not exist" in {
      val svc = makeService()
      svc.update(42L, validCreature).isLeft mustBe true
    }
  }

  "CreatureService.delete" should {

    "return Right(()) when creature exists" in {
      val svc = makeService()
      svc.create(validCreature)
      svc.delete(1L) mustBe Right(())
    }

    "return Left when creature does not exist" in {
      val svc = makeService()
      svc.delete(99L).isLeft mustBe true
    }
  }

  "CreatureService.listAll" should {

    "return all created creatures" in {
      val svc = makeService()
      svc.create(validCreature)
      svc.create(validCreature.copy(name = "Bahamut"))
      svc.listAll().length mustBe 2
    }
  }
}
