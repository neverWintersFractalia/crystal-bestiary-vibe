name := "crystal-bestiary-backend"
organization := "com.fractalia"
version := "1.0-SNAPSHOT"

lazy val root = (project in file(".")).enablePlugins(PlayScala)

scalaVersion := "2.13.14"

libraryDependencies ++= Seq(
  guice,
  filters,
  jdbc,

  // ── Database ────────────────────────────────────────────────────────────
  "org.xerial"              %  "sqlite-jdbc"            % "3.45.3.0",
  "org.playframework.anorm" %% "anorm"                  % "2.7.0",

  // ── JSON ─────────────────────────────────────────────────────────────────
  "org.playframework"       %% "play-json"              % "3.0.4",

  // ── Test ──────────────────────────────────────────────────────────────────
  "org.scalatestplus.play"  %% "scalatestplus-play"     % "7.0.1"  % Test,
  "org.scalatest"           %% "scalatest"              % "3.2.18" % Test,
  "org.scalatestplus"       %% "mockito-4-11"           % "3.2.18.0" % Test
)

// ── Dev settings ──────────────────────────────────────────────────────────────
PlayKeys.devSettings := Seq(
  "play.server.http.port" -> "9000"
)

// ── Test output ──────────────────────────────────────────────────────────────
Test / testOptions += Tests.Argument(TestFrameworks.ScalaTest, "-oDF")
