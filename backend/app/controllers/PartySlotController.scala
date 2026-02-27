package controllers

import play.api.mvc._
import play.api.libs.json._
import services.PartySlotService
import javax.inject._
import scala.concurrent.ExecutionContext

@Singleton
class PartySlotController @Inject()(
  cc: ControllerComponents,
  service: PartySlotService
)(implicit ec: ExecutionContext) extends AbstractController(cc) {

  def list: Action[AnyContent] = Action {
    Ok(Json.toJson(service.getParty()))
  }

  def set: Action[JsValue] = Action(parse.json) { request =>
    val slot      = (request.body \ "slot").asOpt[Int]
    val className = (request.body \ "class_name").asOpt[String]

    (slot, className) match {
      case (Some(s), Some(c)) =>
        service.setSlot(s, c) match {
          case Right(ps)  => Ok(Json.toJson(ps))
          case Left(err)  => BadRequest(Json.obj("error" -> err))
        }
      case _ => BadRequest(Json.obj("error" -> "Missing slot or class_name"))
    }
  }

  def remove(slot: Int): Action[AnyContent] = Action {
    if (service.removeSlot(slot)) NoContent
    else NotFound(Json.obj("error" -> s"Slot $slot not found"))
  }
}
