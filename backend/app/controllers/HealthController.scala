package controllers

import play.api.libs.json._
import play.api.mvc._

import javax.inject.{Inject, Singleton}

@Singleton
class HealthController @Inject()(cc: ControllerComponents) extends AbstractController(cc) {
  def check: Action[AnyContent] = Action {
    Ok(Json.obj("status" -> "ok", "service" -> "crystal-bestiary-backend"))
  }
}
