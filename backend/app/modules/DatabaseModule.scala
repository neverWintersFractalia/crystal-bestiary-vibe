package modules

import migrations.DatabaseMigration
import play.api.inject.{Module, bind}
import play.api.{Configuration, Environment}

/**
 * Registers DatabaseMigration as an eager singleton so the schema is applied on application startup.
 */
class DatabaseModule extends Module {
  override def bindings(environment: Environment, configuration: Configuration) = {
    Seq(bind[DatabaseMigration].toSelf.eagerly())
  }
}
