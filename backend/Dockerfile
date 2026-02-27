# ── Stage 1: build ──────────────────────────────────────────────────────────
FROM sbtscala/scala-sbt:eclipse-temurin-17.0.15_6_1.12.4_3.8.2 AS builder

RUN apt-get update && apt-get install -y --no-install-recommends unzip && rm -rf /var/lib/apt/lists/*

WORKDIR /build

# Copy dependency files first for layer caching
COPY project/build.properties project/
COPY project/plugins.sbt       project/
COPY build.sbt                 .

# Pre-download dependencies (cached layer unless build.sbt changes)
RUN sbt update

# Copy the rest of the source
COPY . .

# Build a standalone production dist
RUN sbt dist

# Unzip the dist artifact
RUN unzip target/universal/crystal-bestiary-backend-1.0-SNAPSHOT.zip -d /app-dist \
    && mv /app-dist/crystal-bestiary-backend-1.0-SNAPSHOT /app-dist/app

# ── Stage 2: runtime ─────────────────────────────────────────────────────────
FROM eclipse-temurin:17-jre-alpine

# SQLite native lib dependency
RUN apk add --no-cache sqlite bash

WORKDIR /opt/app

COPY --from=builder /app-dist/app .

# Data directory for SQLite DB file (mounted as volume)
RUN mkdir -p /data

EXPOSE 9000

ENV APPLICATION_SECRET="crystal-bestiary-secret-changeme"
ENV DB_URL="jdbc:sqlite:/data/crystal.db"

ENTRYPOINT ./bin/crystal-bestiary-backend \
    -Dplay.evolutions.db.default.autoApply=true \
    "-Dplay.http.secret.key=${APPLICATION_SECRET}"
