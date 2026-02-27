package controllers

import models.Character
import services.CharacterService
import play.api.libs.json._
import play.api.mvc._

import javax.inject.{Inject, Singleton}

@Singleton
class CharacterController @Inject()(
  cc:      ControllerComponents,
  service: CharacterService
) extends AbstractController(cc) {

  def list: Action[AnyContent] = Action {
    Ok(Json.toJson(service.listAll()))
  }

  def get(id: Long): Action[AnyContent] = Action {
    service.getById(id) match {
      case Right(c)  => Ok(Json.toJson(c))
      case Left(err) => NotFound(Json.obj("error" -> err))
    }
  }

  def create: Action[JsValue] = Action(parse.json) { request =>
    request.body.validate[Character] match {
      case JsSuccess(c, _) =>
        service.create(c) match {
          case Right(created) => Created(Json.toJson(created))
          case Left(err)      => UnprocessableEntity(Json.obj("error" -> err))
        }
      case JsError(e) =>
        BadRequest(Json.obj("error" -> JsError.toJson(e)))
    }
  }

  def update(id: Long): Action[JsValue] = Action(parse.json) { request =>
    request.body.validate[Character] match {
      case JsSuccess(c, _) =>
        service.update(id, c) match {
          case Right(updated) => Ok(Json.toJson(updated))
          case Left(err)      =>
            if (err.contains("not found")) NotFound(Json.obj("error" -> err))
            else UnprocessableEntity(Json.obj("error" -> err))
        }
      case JsError(e) =>
        BadRequest(Json.obj("error" -> JsError.toJson(e)))
    }
  }

  def delete(id: Long): Action[AnyContent] = Action {
    service.delete(id) match {
      case Right(_)  => NoContent
      case Left(err) =>
        if (err.contains("not found")) NotFound(Json.obj("error" -> err))
        else InternalServerError(Json.obj("error" -> err))
    }
  }
}
