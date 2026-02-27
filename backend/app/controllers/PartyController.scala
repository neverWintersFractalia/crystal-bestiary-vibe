package controllers

import models.PartyMember
import services.PartyService
import play.api.libs.json._
import play.api.mvc._

import javax.inject.{Inject, Singleton}

@Singleton
class PartyController @Inject()(
  cc:      ControllerComponents,
  service: PartyService
) extends AbstractController(cc) {

  def list: Action[AnyContent] = Action {
    Ok(Json.toJson(service.listParty()))
  }

  def add: Action[JsValue] = Action(parse.json) { request =>
    request.body.validate[PartyMember] match {
      case JsSuccess(p, _) =>
        service.addToParty(p) match {
          case Right(member) => Created(Json.toJson(member))
          case Left(err)     => UnprocessableEntity(Json.obj("error" -> err))
        }
      case JsError(e) =>
        BadRequest(Json.obj("error" -> JsError.toJson(e)))
    }
  }

  def move(id: Long): Action[JsValue] = Action(parse.json) { request =>
    (request.body \ "slot").asOpt[Int] match {
      case Some(slot) =>
        service.moveToSlot(id, slot) match {
          case Right(member) => Ok(Json.toJson(member))
          case Left(err)     =>
            if (err.contains("not found")) NotFound(Json.obj("error" -> err))
            else UnprocessableEntity(Json.obj("error" -> err))
        }
      case None =>
        BadRequest(Json.obj("error" -> "Field 'slot' (integer) is required"))
    }
  }

  def remove(id: Long): Action[AnyContent] = Action {
    service.removeFromParty(id) match {
      case Right(_)  => NoContent
      case Left(err) =>
        if (err.contains("not found")) NotFound(Json.obj("error" -> err))
        else InternalServerError(Json.obj("error" -> err))
    }
  }
}
