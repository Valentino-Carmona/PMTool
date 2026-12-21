# PMTool — Portfolio, WBS (EDT) & Dependency Management Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Render-c9a96e?style=flat&logo=render&logoColor=0b0b0d)](https://pmtool-frontend-yql8.onrender.com/)
[![Build and Test PMTool](https://github.com/Valentino-Carmona/PMTool/actions/workflows/build-and-test.yml/badge.svg)](https://github.com/Valentino-Carmona/PMTool/actions/workflows/build-and-test.yml)
[![codecov](https://codecov.io/gh/Valentino-Carmona/PMTool/graph/badge.svg)](https://codecov.io/gh/Valentino-Carmona/PMTool)
![Java 21](https://img.shields.io/badge/Java-21-ED8B00?style=flat&logo=openjdk&logoColor=white)
![Spring Boot 3.4.5](https://img.shields.io/badge/Spring%20Boot-3.4.5-6DB33F?style=flat&logo=springboot&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=0b0b0d)
![TypeScript 5.7](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript&logoColor=white)
![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat&logo=docker&logoColor=white)
![BDD Cucumber](https://img.shields.io/badge/BDD-Cucumber-23D96C?style=flat&logo=cucumber&logoColor=white)
![JaCoCo 96.4%](https://img.shields.io/badge/JaCoCo-96.4%25-brightgreen?style=flat)
![Architecture C4](https://img.shields.io/badge/Architecture-C4_Model-blue?style=flat)

> [!IMPORTANT]
> **Live Deployment:** **[https://pmtool-frontend-yql8.onrender.com/](https://pmtool-frontend-yql8.onrender.com/)**
> Hosted on Render. The first request after inactivity may take a moment while the service wakes up.

PMTool is a full-stack web application for project and portfolio management built around multi-level Work Breakdown Structures (EDT / WBS), `Finish-to-Start` dependencies with `lead/lag` offsets, recursive topological scheduling of planned dates, relational persistence (PostgreSQL 16 / H2 managed with Flyway), and a dark developer-first React 19 SPA.

---

## 01. Overview & Project Evolution

### Academic Origin & Full-Stack Evolution

PMTool started across five iterative stages in the **Software Engineering I** course at the Faculty of Engineering, University of Buenos Aires (FIUBA). The progression is preserved through branch history in this repository (`ejercicio2`, `ejercicio3`, `ejercicio4`, `ejercicio5`, `entrega-110113`) and in the original public academic repository [ValentinoCarmonaS/PMTool-110113](https://github.com/ValentinoCarmonaS/PMTool-110113):

1. **Requirements Reverse Engineering & Stakeholder Analysis:** requirements specification, traceability matrix, and Onion Model stakeholder mapping ([docs/requisitos.md](docs/requisitos.md), [docs/interesados.md](docs/interesados.md)).
2. **Domain Storytelling:** coarse-grained domain stories capturing portfolio and project workflows ([docs/ddd.md](docs/ddd.md)).
3. **User Stories & Domain Modeling:** Gherkin / Cucumber `.feature` files linked to a formal domain model and data dictionary ([docs/mdd.md](docs/mdd.md)).
4. **Architecture, Implementation & Prototyping:** C4 modeling, layered Java 21 domain implementation, recursive scheduling, unit/BDD tests, and interactive Figma UI prototypes ([docs/arquitectura.md](docs/arquitectura.md), [docs/prototipos.md](docs/prototipos.md), [docs/prototipo.pdf](docs/prototipo.pdf)).
5. **Relational Database Design & CI:** 3NF relational schema design ([docs/bd.md](docs/bd.md)), multi-project console simulation, JaCoCo coverage reporting, and GitHub Actions CI.

In the **Full-Stack Evolution (`feat/fullstack-platform`)**, the pure Java 21 domain engine was preserved and expanded into a multi-module platform adding a Spring Boot 3.4.5 REST API (`/api/v1`), Spring Data JPA and Flyway persistence aligned with [docs/bd.md](docs/bd.md), OpenAPI / Swagger UI, a React 19 + TypeScript 5.7 SPA, Docker Compose orchestration, and a dual-job CI pipeline (backend + frontend).

### Authorship & Ownership

PMTool — both the five academic stages at FIUBA and the subsequent full-stack platform evolution — is **100% individual work** by Valentino Carmona. It is a separate repository and individual project from the team-based PSA project developed in the same Software Engineering I course.

---

## 02. Key Capabilities

* **Portfolio Management:** project creation with sequential codes (`PRY-XXX`), budget and estimated hours tracking, unique project name enforcement, aggregate KPIs, filtering by `estado` and `nombre`, and project deletion.
* **Multi-Level WBS / EDT Hierarchy:** root activities and nested subactivities with automatic hierarchical numbering (`1`, `1.1`, `1.1.1`) and expandable tree inspection.
* **Finish-to-Start (FS) Dependencies & Cycle Validation:** up to one FS predecessor per activity with optional negative `lead` or positive `lag` offsets (in days), plus self-reference and directed-graph cycle rejection via `ValidadorCiclosDependencias`.
* **Recursive & Topological Scheduling:** computes leaf and parent planned dates from the project start date when planning (`PLANIFICADO` → `EN_CURSO`), and recalculates planned schedules automatically when dependencies or activities change in an in-progress project.
* **Proportional Gantt Timeline:** frontend timeline scaled to the project's planned date range, differentiating summary parent nodes, leaf tasks, execution statuses, and FS dependencies.
* **Project & Activity Lifecycle + Role Selector:** activity activation (`PLANIFICADA` → `EN_EJECUCION`) and completion (`COMPLETADA`) with automatic real-date recording, project closure (`FINALIZADO`) gated on every activity being finished, and a client-side role selector (`Vista completa`, `Gerente de Portafolio`, `Gerente de Proyecto`) persisted in `localStorage`.

---

## 03. Architecture

The full C4 architecture specification is documented in [docs/arquitectura.md](docs/arquitectura.md).

### 3.1. C4 Model — Level 1: System Context

The two primary actors interacting with PMTool are:

* **Portfolio Manager (`Gerente de Portafolio`):** creates and oversees projects across the portfolio.
* **Project Manager (`Gerente de Proyecto`):** plans start dates, builds the hierarchical EDT, manages `Finish-to-Start` dependencies, tracks activity execution, and closes projects.

![System Context Diagram](docs/img/Diagrama_De_Contexto.png)

### 3.2. C4 Model — Level 2: Container Diagram

```mermaid
flowchart LR
    PM["Portfolio Manager<br/>(Gerente de Portafolio)"]
    PJM["Project Manager<br/>(Gerente de Proyecto)"]

    subgraph PMTool["PMTool System"]
        FE["Frontend Web SPA<br/>React 19, TypeScript 5.7,<br/>Vite 6, Tailwind CSS v4, Nginx"]
        API["Backend REST API<br/>Java 21, Spring Boot 3.4.5,<br/>OpenAPI / Swagger UI"]
        DOM["Pure Domain & Managers<br/>Proyecto, Actividad, FinishToStart,<br/>ValidadorCiclosDependencias,<br/>GerentePortafolio, GerenteProyecto"]
        DB[("Relational Database<br/>PostgreSQL 16 / H2<br/>Flyway 3NF Schema")]
    end

    PM -->|"Uses portfolio flows"| FE
    PJM -->|"Uses WBS, Gantt & dependency flows"| FE
    FE -->|"HTTP / JSON (/api/v1)"| API
    API -->|"Orchestrates use cases"| DOM
    API -->|"Spring Data JPA + Flyway"| DB
```

The same container architecture is documented in PlantUML inside [docs/arquitectura.md](docs/arquitectura.md). The pre-fullstack image `docs/img/Diagrama_De_Contenedores.png` is kept in the repository as a historical artifact.

### 3.3. Backend & Frontend Structure

#### Backend (`backend/app/src/main/java/org/pmtool/`)

* **Pure domain & validation (`model`, `model.valueobject`, `validation`):** `Proyecto`, `Actividad`, `IDependencia`, `FinishToStart`, `NumeroEDT`, `Duracion`, and `ValidadorCiclosDependencias` with zero Spring or JPA annotations.
* **Orchestration (`manager`, `repository`):** `GerentePortafolio`, `GerenteProyecto`, `ProyectoRepository` port, and `InMemoryProyectoRepository`.
* **Persistence (`persistence.entity`, `persistence.repository`):** `ProyectoEntity`, `ActividadEntity`, `ActividadId`, Spring Data repositories, `JpaProyectoRepository` adapter, and Flyway migration `V1__create_pmtool_schema.sql`.
* **Web & API (`controller`, `service`, `dto`, `mapper`, `exception`, `config`):** three REST controllers, Bean Validation request/response DTOs, mappers, `GlobalExceptionHandler` (`ErrorResponse`), `CorsConfig`, `OpenApiConfig`, `DomainConfig`, and `DataSeeder`.
* **Dual entry points:** `org.pmtool.PmtoolApiApplication` serves the REST API (`bootRun` / `pmtool-backend.jar`), while `org.pmtool.app.Main` preserves the classic console simulation (`run`).

#### Frontend (`frontend/src/`)

* **Stack:** React 19, TypeScript 5.7, Vite 6, Tailwind CSS v4, TanStack Query v5, React Router v7, and Lucide icons.
* **Pages (`pages/`):** `PortafolioPage`, `CrearProyectoPage`, `ProyectoDetallePage`, and `ActividadDetallePage`.
* **Core modules (`components/`, `context/`, `styles/`):** `EdtTree`, `CrearActividadModal`, `GanttTimeline`, `DependenciasPanel`, `RoleContext`, and centralized visual tokens in `frontend/src/styles/tokens.css`.

### 3.4. Domain Model (MDD)

The domain entities, value objects, relationships, and data dictionary are documented in [docs/mdd.md](docs/mdd.md).

![Domain Model](docs/img/mdd.png)

---

## 04. Engineering Decisions & Trade-offs

### 1. Decoupled Pure Java Domain behind `ProyectoRepository` Port

* **Why:** evolve the original Java domain engine into a Spring Boot + JPA backend without rewriting domain invariants or breaking existing Cucumber BDD scenarios.
* **Decision:** keep `org.pmtool.model`, `validation`, and `manager` free of Spring and JPA annotations; add `JpaProyectoRepository` as a persistence adapter alongside `InMemoryProyectoRepository`.
* **Trade-off:** requires explicit entity-to-domain mapping and reconstitution methods (`Proyecto.reconstituir`, `Actividad.reconstituir`) instead of annotating domain classes directly as `@Entity`.
* **Result:** all 30 original Cucumber BDD scenarios and domain unit tests stay fast and framework-independent while relational persistence is tested separately.

### 2. Flyway Schema Aligned 1:1 with the 3NF Design

* **Why:** implement the academic ER design as an explicit relational schema instead of letting Hibernate auto-generate tables.
* **Decision:** run with `spring.jpa.hibernate.ddl-auto=validate` and apply Flyway migration `V1__create_pmtool_schema.sql` using composite primary/foreign keys `(proyecto_numero, numero_edt)` for parent and predecessor links.
* **Trade-off:** requires keeping SQL migrations and JPA entities strictly synchronized on every schema change.
* **Result:** schema drift fails fast at startup and during automated tests across both H2 (PostgreSQL compatibility mode) and PostgreSQL 16.

### 3. File-Based H2 Default vs. PostgreSQL 16 Profile

* **Why:** allow local startup without Docker or an external PostgreSQL server while supporting PostgreSQL 16 in containerized runs.
* **Decision:** use file-based H2 (`MODE=PostgreSQL`) as the default profile, connect to PostgreSQL 16 via `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` under the `postgres` profile, and run automated tests against in-memory H2 with seeding disabled.
* **Trade-off:** SQL migrations and queries must remain compatible with both H2 PostgreSQL mode and PostgreSQL 16.
* **Result:** single-command local backend startup (`bootRun`) and reproducible multi-container startup via Docker Compose.

### 4. Dual Entry Points (REST API + Console Simulation)

* **Why:** keep backward compatibility with the academic deliverable (`Main.java` multi-project simulation executed in CI) while serving the full-stack HTTP API.
* **Decision:** keep `application.mainClass = org.pmtool.app.Main` for `./gradlew run` and set `springBoot.mainClass = org.pmtool.PmtoolApiApplication` for `./gradlew bootRun` and `bootJar`.
* **Trade-off:** both executable entry points must remain covered and verified in CI.
* **Result:** the historical console simulation and the REST API coexist cleanly within the same `backend/` module.

### 5. Client-Side Role Selector Instead of Authentication / JWT

* **Why:** the original domain requirements distinguish `Gerente de Portafolio` and `Gerente de Proyecto` actions without requiring user accounts or authentication.
* **Decision:** implement a role switcher in `RoleContext` (`Vista completa`, `Gerente de Portafolio`, `Gerente de Proyecto`) persisted in `localStorage` instead of introducing login/JWT outside the specification.
* **Trade-off:** role separation is enforced only in the UI, not as backend authorization.
* **Result:** evaluators can switch between both actor workflows immediately without credential setup, with this boundary documented explicitly.

---

## 05. REST API & Persistence

All endpoints are served under `/api/v1`. Interactive OpenAPI documentation is available at http://localhost:8080/swagger-ui.html (OpenAPI JSON schema at `/api-docs`).

Errors are mapped centrally by `GlobalExceptionHandler` into a uniform `ErrorResponse` payload (`timestamp`, `status`, `error`, `message`, `path`, `validationErrors`) covering `400`, `404`, `409`, and `500` responses.

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/portafolio` | Aggregate portfolio KPIs and project summary list |
| `GET` | `/api/v1/proyectos` | List projects with optional `estado` and `nombre` query filters |
| `POST` | `/api/v1/proyectos` | Create a project in `PLANIFICADO` state (`201 Created`) |
| `GET` | `/api/v1/proyectos/{id}` | Retrieve project details with hierarchical EDT tree |
| `POST` | `/api/v1/proyectos/{id}/planificar` | Schedule project from a start date (`PLANIFICADO` → `EN_CURSO`) |
| `POST` | `/api/v1/proyectos/{id}/finalizar` | Close project (`FINALIZADO`) once all activities are finished |
| `DELETE` | `/api/v1/proyectos/{id}` | Delete project (`204 No Content`) |
| `POST` | `/api/v1/proyectos/{id}/actividades` | Create root activity (`201 Created`) |
| `GET` | `/api/v1/proyectos/{id}/actividades/{numeroEdt}` | Retrieve a single activity by EDT number |
| `POST` | `/api/v1/proyectos/{id}/actividades/{numeroEdt}/subactividades` | Create nested subactivity (`201 Created`) |
| `POST` | `/api/v1/proyectos/{id}/actividades/{numeroEdt}/activar` | Activate activity (`EN_EJECUCION`) |
| `POST` | `/api/v1/proyectos/{id}/actividades/{numeroEdt}/finalizar` | Complete activity (`COMPLETADA`) |
| `PUT` | `/api/v1/proyectos/{id}/actividades/{numeroEdt}/dependencia` | Assign or replace FS dependency with `lead/lag` |
| `DELETE` | `/api/v1/proyectos/{id}/actividades/{numeroEdt}/dependencia` | Remove activity dependency |

### Database Profiles & Seeding

The relational schema in 3NF is documented in [docs/bd.md](docs/bd.md) and applied by Flyway via `backend/app/src/main/resources/db/migration/V1__create_pmtool_schema.sql`.

| Profile | Database | Configuration | Usage |
| :--- | :--- | :--- | :--- |
| Default | File-based H2 (`backend/app/data/pmtool`, PostgreSQL mode) | `application.properties` | Local execution without Docker |
| `postgres` | PostgreSQL 16 (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`) | `application-postgres.properties` | Docker Compose or external PostgreSQL |
| `test` | In-memory H2 (`pmtool_test`, `pmtool.seed.enabled=false`) | `application-test.properties` | Automated backend test suite |

When `pmtool.seed.enabled=true` and the database is empty, `DataSeeder` idempotently seeds three sample projects: `Proyecto Ejemplo`, `CC1001 - Coca Cola Chatbot`, and `ML2002 - ML Agents`.

---

## 06. Testing, Verification & CI

Measured results on `feat/fullstack-platform` across backend (Gradle, JUnit 5, Cucumber, JaCoCo) and frontend (Vitest, React Testing Library, TypeScript, Vite):

| Metric | Measured Result |
| :--- | :--- |
| **Total Automated Tests** | **111** (103 backend + 8 frontend) |
| **Failures / Errors / Ignored** | **0** (100% passing) |
| **Backend BDD Scenarios (Cucumber)** | **30** passing across 8 `.feature` files (`US-03`–`US-10`) |
| **Backend JUnit 5 Tests** | **73** passing (domain, value objects, cycle validator, managers, mappers, services, controllers, exception handler, JPA integration, API E2E, `Main`) |
| **JaCoCo Instruction Coverage** | **96.42%** (4,896 / 5,078 — enforced gate `>= 90%`) |
| **JaCoCo Line Coverage** | **96.78%** (1,202 / 1,242) |
| **JaCoCo Branch Coverage** | **77.82%** (193 / 248) |
| **JaCoCo Method Coverage** | **95.64%** (263 / 275) |
| **JaCoCo Class Coverage** | **100%** (42 / 42) |
| **Frontend Tests (Vitest + Testing Library)** | **8** passing across 5 test files + clean `tsc --noEmit && vite build` |

### CI Pipeline (GitHub Actions)

Configured in `.github/workflows/build-and-test.yml` for pushes and pull requests targeting `main` and `feat/fullstack-platform`:

* **`build` job (JDK 21, `backend/`):** runs `./gradlew validate` (Spotless, Checkstyle, PMD), `./gradlew build` (unit, BDD, API, JPA, E2E tests and JaCoCo `>= 90%` verification), executes `./gradlew run --quiet` capturing `main.log`, uploads coverage to Codecov, and archives test, JaCoCo, Cucumber, Checkstyle, and build artifacts.
* **`frontend` job (Node.js 22, `frontend/`):** runs `npm ci`, `npm test`, and `npm run build`.

---

## 07. Engineering Documentation

| Artifact | Description |
| :--- | :--- |
| [Requirements & Traceability](docs/requisitos.md) | Reverse-engineered requirements specification and traceability matrix |
| [Stakeholder Analysis](docs/interesados.md) | Stakeholder identification and Onion Model |
| [Domain Storytelling](docs/ddd.md) | Coarse-grained domain stories |
| [Domain Model](docs/mdd.md) | Domain entities, value objects, relationships, and data dictionary |
| [Architecture (C4 Model)](docs/arquitectura.md) | C4 Context and Container diagrams and layered design |
| [UI Prototypes & Design Notes](docs/prototipos.md) | Initial UI design decisions and Figma prototype link |
| [UI Prototype Snapshot (PDF)](docs/prototipo.pdf) | Frozen PDF snapshot of the initial academic prototype |
| [Relational Database Design (3NF)](docs/bd.md) | ER diagram and relational schema justification |

---

## 08. UI Evolution & Initial Prototype

During the academic stage, the interface flows were designed as an **interactive Figma prototype** using a light blue/green palette and a conceptual login screen: [Open the PMTool Figma Prototype](https://www.figma.com/proto/hFTAmDw03fC3X70Vi29zVv/PMTool?node-id=4-5388&p=f&t=Ji59y6wYZXWxla7R-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=4%3A5388) (snapshot preserved in [docs/prototipo.pdf](docs/prototipo.pdf)).

The implemented React 19 SPA (`frontend/`) evolved away from that initial draft into a **dark developer-first visual system** (`#0b0b0d` canvas, `#111115` raised surfaces, `#c9a96e` warm gold accent, `Geist` + `DM Mono` typography, `1px` borders, and WCAG 2.2 AA contrast tokens in `frontend/src/styles/tokens.css`). It adds an interactive proportional Gantt timeline and replaces the conceptual login screen with the client-side role selector (`RoleContext`).

### Initial Academic Prototype (Figma)

| Portfolio Dashboard | Project EDT Hierarchy |
| :---: | :---: |
| ![Initial Prototype — Portfolio Dashboard](docs/img/PMTool_Prototipo/Portafolio.png) | ![Initial Prototype — Project EDT](docs/img/PMTool_Prototipo/Proyecto.png) |

| Activity & Dependency Configuration | Project Creation Modal |
| :---: | :---: |
| ![Initial Prototype — Dependencies](docs/img/PMTool_Prototipo/Dependencia.png) | ![Initial Prototype — Create Project](docs/img/PMTool_Prototipo/CrearProyecto.png) |

---

## 09. Quick Start & Project Structure

### Prerequisites

* **Option 1 (Docker Compose):** Docker and Docker Compose.
* **Option 2 (Direct local execution):** Java 21 (Gradle 8.12.1 wrapper included) and Node.js 22 with npm.

### Option 1: Docker Compose (Recommended)

Linux / macOS:

```bash
cp .env.example .env && docker compose up --build
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env; docker compose up --build
```

Services started by Compose:

* **Frontend SPA:** http://localhost:3000
* **Backend REST API:** http://localhost:8080/api/v1 (also proxied at http://localhost:3000/api/v1)
* **Swagger UI:** http://localhost:8080/swagger-ui.html
* **PostgreSQL 16:** `localhost:5432`

### Option 2: Direct Local Execution (No Docker)

Backend (from `backend/`):

```bash
# Linux / macOS
./gradlew bootRun         # Starts REST API on http://localhost:8080 (file H2 at backend/app/data/pmtool)
./gradlew run --quiet     # Runs the classic console simulation (org.pmtool.app.Main)
```

```powershell
# Windows PowerShell
.\gradlew.bat bootRun     # Starts REST API on http://localhost:8080 (file H2 at backend/app/data/pmtool)
.\gradlew.bat run --quiet # Runs the classic console simulation (org.pmtool.app.Main)
```

Frontend (from `frontend/`):

```bash
npm install
npm run dev               # Starts Vite on http://localhost:5173 with /api proxied to :8080
```

### Running Tests & Quality Checks

Backend (from `backend/`, use `.\gradlew.bat` on Windows PowerShell):

```bash
./gradlew validate        # Spotless, Checkstyle, and PMD
./gradlew cucumberTest    # Cucumber BDD scenarios only
./gradlew build           # Unit, BDD, API, JPA, E2E tests and JaCoCo >= 90% gate
```

Generated backend reports:

* Test report: `backend/app/build/reports/tests/test/index.html`
* JaCoCo coverage report: `backend/app/build/reports/jacoco/test/html/index.html`
* Cucumber reports: `backend/app/build/reports/cucumber/`

Frontend (from `frontend/`):

```bash
npm test                  # Vitest + React Testing Library
npm run build             # TypeScript type-check (tsc --noEmit) + Vite production build
```

### Project Structure

```text
PMTool/
├── .github/
│   └── workflows/
│       └── build-and-test.yml      # Dual-job CI pipeline (backend + frontend)
├── backend/
│   ├── Dockerfile
│   ├── build.gradle.kts
│   ├── settings.gradle.kts
│   ├── config/                     # Checkstyle and PMD rulesets
│   └── app/
│       ├── build.gradle.kts
│       └── src/
│           ├── main/
│           │   ├── java/org/pmtool/
│           │   │   ├── app/        # Console simulation entry point (Main)
│           │   │   ├── config/     # CORS, OpenAPI, domain beans, DataSeeder
│           │   │   ├── controller/ # REST controllers (/api/v1)
│           │   │   ├── dto/        # Request/response records
│           │   │   ├── exception/  # GlobalExceptionHandler & ErrorResponse
│           │   │   ├── manager/    # GerentePortafolio, GerenteProyecto
│           │   │   ├── mapper/     # Domain-to-DTO mappers
│           │   │   ├── model/      # Pure domain entities & value objects
│           │   │   ├── persistence/# JPA entities & JpaProyectoRepository adapter
│           │   │   ├── repository/ # ProyectoRepository port & in-memory impl
│           │   │   ├── service/    # Application services
│           │   │   └── validation/ # Dependency cycle detection
│           │   └── resources/
│           │       ├── application.properties
│           │       ├── application-postgres.properties
│           │       └── db/migration/
│           │           └── V1__create_pmtool_schema.sql
│           └── test/
│               ├── java/org/pmtool/
│               └── resources/
│                   ├── application-test.properties
│                   └── features/   # Gherkin BDD scenarios (US-03 to US-10)
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── api/                    # HTTP client & typed API modules
│       ├── components/             # EDT tree, Gantt timeline, dependencies, UI kit
│       ├── context/                # RoleContext (client-side role selector)
│       ├── pages/                  # Portfolio, create project, project & activity views
│       ├── styles/                 # Design tokens (tokens.css) & base styles
│       ├── types/                  # TypeScript domain/API contracts
│       └── utils/                  # EDT & formatting helpers + unit tests
├── docs/
│   ├── requisitos.md
│   ├── interesados.md
│   ├── ddd.md
│   ├── mdd.md
│   ├── arquitectura.md
│   ├── prototipos.md
│   ├── prototipo.pdf
│   ├── bd.md
│   └── img/
├── docker-compose.yml
└── .env.example
```

---

## 10. Known Limitations & Author

### Known Limitations & Scope Boundaries

* **No backend authentication, authorization, or multi-tenancy:** role separation is implemented as a client-side selector aligned with the original domain scope.
* **No in-place activity editing or deletion endpoints:** existing activity names/durations cannot be updated via the API, and individual activity deletion is not implemented in `/api/v1`.
* **CI only:** automated workflows cover validation, tests, coverage, and build verification; there is no automated continuous deployment.
* **Historical container image:** `docs/img/Diagrama_De_Contenedores.png` reflects the earlier pre-fullstack architecture; the current container view is maintained in the Mermaid diagram above and in PlantUML inside [docs/arquitectura.md](docs/arquitectura.md).

### Author

**Valentino Carmona**
Computer Engineering Student — University of Buenos Aires (FIUBA)

* [Engineering Portfolio — valentinocarmonas.github.io](https://valentinocarmonas.github.io/)
* [Primary GitHub — @ValentinoCarmonaS](https://github.com/ValentinoCarmonaS)
* [Repository Account — @Valentino-Carmona](https://github.com/Valentino-Carmona)
* [Original Academic Repository — PMTool-110113](https://github.com/ValentinoCarmonaS/PMTool-110113)
