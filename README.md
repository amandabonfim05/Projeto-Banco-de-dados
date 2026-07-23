# Database Project

A multi-language project that implements a database-centered application using Java, TypeScript, and PL/pgSQL. This repository contains server-side code (Java), client-side / tooling (TypeScript), database procedures and scripts (PL/pgSQL), and supporting assets (CSS, HTML, JS).

## Table of contents
- [About](#about)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Repository structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Setup](#setup)
  - [Database (PostgreSQL) setup](#database-postgresql-setup)
  - [Backend (Java)](#backend-java)
  - [Frontend / Tools (TypeScript)](#frontend--tools-typescript)
- [Testing](#testing)
- [Migrations & DB scripts](#migrations--db-scripts)
- [Environment variables](#environment-variables)
- [Languages](#languages)

## About
This repository implements a database-focused application composed of:
- A Java-based backend (REST API and/or business logic).
- TypeScript code for the frontend or auxiliary tooling.
- PL/pgSQL functions and scripts for stored procedures and database logic.

The project emphasizes strong database logic, server-side validation, and a typed client/tooling layer.

## Features
- Well-defined database procedures in PL/pgSQL
- Java backend exposing business logic and API endpoints
- TypeScript-based frontend or developer tooling
- Scripts for initializing and seeding the database
- Test suites for backend and frontend components (where present)

## Tech stack
- Java (backend)
- TypeScript (frontend / tooling)
- PostgreSQL / PLpgSQL (database)
- HTML / CSS / JavaScript (static assets)
- Build tools: Maven or Gradle (Java), npm or yarn (TypeScript)

Languages composition (approximate):
- TypeScript: 43.5%
- Java: 37.5%
- PLpgSQL: 13.9%
- CSS: 3.5%
- JavaScript: 1.3%
- HTML: 0.3%

## Repository structure (example)
The actual paths may vary; adapt commands below to your repository layout.
- /backend — Java application (Maven/Gradle)
- /frontend — TypeScript application or UI
- /db — SQL dumps, PL/pgSQL functions, migrations
- /scripts — helper scripts (seed, dev tools)
- /docs — documentation and design notes

## Prerequisites
- Git
- Java JDK 11+ (or the version the project targets)
- Maven or Gradle (depending on backend)
- Node.js 16+ and npm or yarn
- PostgreSQL 12+ (or the version targeted)
- psql or a DB admin tool for running SQL scripts

## Setup 

### Database (PostgreSQL) setup
1. Create a database and user (adjust names & credentials to your environment):
   sudo -u postgres psql
   CREATE DATABASE my_database;
   CREATE USER my_user WITH ENCRYPTED PASSWORD 'strongpassword';
   GRANT ALL PRIVILEGES ON DATABASE my_database TO my_user;
   \q

2. Run the SQL setup and PL/pgSQL scripts located in the `db/` directory:
   psql -U my_user -d my_database -f db/schema.sql
   psql -U my_user -d my_database -f db/functions.sql
   psql -U my_user -d my_database -f db/seed.sql

### Backend (Java)
Adjust the commands based on whether the backend uses Maven or Gradle.

Maven:
1. Enter the backend directory:
   cd backend
2. Install dependencies & build:
   mvn clean package
3. Run:
   java -jar target/<your-backend-artifact>.jar

Gradle:
1. Enter the backend directory:
   cd backend
2. Build and run (Gradle wrapper):
   ./gradlew bootRun
   or
   ./gradlew build && java -jar build/libs/<your-backend-artifact>.jar

Make sure environment variables (database URL, user, password, ports) are set before running (see [Environment variables](#environment-variables)).

### Frontend / Tools (TypeScript)
1. Enter the frontend or tools directory:
   cd frontend
2. Install dependencies:
   npm install
   or
   yarn
3. Run in development:
   npm run dev
   or
   yarn dev
4. Build for production:
   npm run build
   or
   yarn build

If TypeScript is used for CLI or tooling, check the package.json scripts and follow them.

## Testing
- Backend tests (Java): from /backend:
  mvn test
  or
  ./gradlew test

- Frontend tests (TypeScript): from /frontend:
  npm test
  or
  yarn test

## Migrations & DB scripts
If the repo includes a `db/migrations` directory or a migration tool, use it to apply schema changes. Recommended migration tools:
- Flyway
- Liquibase
- sqitch

If no migration tool is present, apply SQL files in `db/` in the intended order (schema, functions, seeds).

## Environment variables
Create a `.env` or configure your runtime environment with variables such as:
- DATABASE_URL (or DB_HOST, DB_PORT, DB_NAME)
- DB_USER
- DB_PASSWORD
- SERVER_PORT
- FRONTEND_PORT
- JWT_SECRET (if authentication is used)
- Any third-party API keys
