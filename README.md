# PMTool — Gestión de portafolios, EDT y dependencias

[![Build and Test PMTool](https://github.com/Valentino-Carmona/PMTool/actions/workflows/build-and-test.yml/badge.svg)](https://github.com/Valentino-Carmona/PMTool/actions/workflows/build-and-test.yml)
[![codecov](https://codecov.io/gh/Valentino-Carmona/PMTool/graph/badge.svg)](https://codecov.io/gh/Valentino-Carmona/PMTool)
![Java 21](https://img.shields.io/badge/Java-21-ED8B00?style=flat&logo=openjdk&logoColor=white)
![Spring Boot 3](https://img.shields.io/badge/Spring%20Boot-3.4-6DB33F?style=flat&logo=springboot&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=0b0b0d)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript&logoColor=white)

Actualizado el 20/12/2026.

PMTool es una aplicación full-stack de gestión de proyectos y portafolios centrada en estructuras jerárquicas de desglose de trabajo (EDT/WBS), dependencias `Finish-to-Start` con `lead/lag`, cálculo recursivo topológico de fechas planificadas y control del ciclo de vida de proyectos y actividades.

---

## Estructura del repositorio

```text
PMTool-110113/
├── backend/              # Motor de dominio Java 21, API REST Spring Boot 3, JPA + Flyway y tests
├── frontend/             # SPA React 19, TypeScript, Vite, Tailwind CSS v4 (sistema visual oscuro)
├── docs/                 # Requisitos, modelo de dominio, DER, arquitectura C4 y prototipos
├── .github/workflows/    # Pipeline CI (jobs de backend y frontend)
├── docker-compose.yml    # Orquestación de PostgreSQL 16, backend y frontend (Nginx)
└── .env.example          # Variables de entorno de referencia
```

---

## Funcionalidades implementadas

* **Portafolio de proyectos:** alta de proyectos con código secuencial `PRY-XXX`, presupuesto, horas estimadas, validación de nombre único, KPIs agregados, filtrado por nombre/estado y eliminación.
* **Estructura EDT multinivel:** actividades principales y subactividades con numeración automática (`1`, `1.1`, `1.1.1`) y consulta jerárquica expandible.
* **Dependencias Finish-to-Start (FS):** asignación, reemplazo y eliminación de una dependencia por actividad con soporte de adelantos (`lead < 0`) y retrasos (`lag > 0`), incluyendo detección de auto-referencias y ciclos.
* **Planificación y recálculo automático:** resolución topológica de dependencias al planificar (`PLANIFICADO` → `EN_CURSO`) y recálculo automático ante cambios en proyectos en curso.
* **Cronograma Gantt:** visualización temporal proporcional al rango planificado del proyecto diferenciando nodos padre, tareas hoja, estado y dependencias.
* **Ciclo de vida y roles:** activación y finalización de actividades con registro automático de fechas reales, cierre de proyecto sujeto a completitud total, y selector de rol activo en la interfaz (`Vista completa`, `Gerente de Portafolio`, `Gerente de Proyecto`).

---

## Arquitectura

La arquitectura completa (contexto y contenedores C4) está documentada en [docs/arquitectura.md](docs/arquitectura.md). El diseño relacional en 3FN está en [docs/bd.md](docs/bd.md).

### Perfiles de base de datos (backend)

| Perfil | Base de datos | Uso |
|---|---|---|
| Por defecto | H2 en archivo (`backend/data/pmtool`) | Ejecución local sin Docker |
| `postgres` | PostgreSQL 16 (variables `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`) | Ejecución con Docker Compose o Postgres externo |
| `test` | H2 en memoria | Suite de pruebas automatizadas |

En los perfiles locales y `postgres`, Flyway aplica `V1__create_pmtool_schema.sql` al iniciar y `DataSeeder` precarga de forma idempotente los tres proyectos de ejemplo (`Proyecto Ejemplo`, `CC1001 - Coca Cola Chatbot`, `ML2002 - ML Agents`) cuando la base está vacía.

---

## Endpoints principales de la API REST (`/api/v1`)

La documentación interactiva OpenAPI se sirve en `http://localhost:8080/swagger-ui.html` (esquema JSON en `/api-docs`).

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/v1/portafolio` | Métricas agregadas y listado de proyectos |
| `GET` | `/api/v1/proyectos` | Listado filtrable por `estado` y `nombre` |
| `POST` | `/api/v1/proyectos` | Crear proyecto (`PLANIFICADO`) |
| `GET` | `/api/v1/proyectos/{id}` | Detalle de proyecto con árbol EDT |
| `POST` | `/api/v1/proyectos/{id}/planificar` | Planificar proyecto (`EN_CURSO`) |
| `POST` | `/api/v1/proyectos/{id}/finalizar` | Finalizar proyecto (`FINALIZADO`) |
| `DELETE` | `/api/v1/proyectos/{id}` | Eliminar proyecto |
| `POST` | `/api/v1/proyectos/{id}/actividades` | Crear actividad raíz |
| `GET` | `/api/v1/proyectos/{id}/actividades/{numeroEdt}` | Obtener actividad por número EDT |
| `POST` | `/api/v1/proyectos/{id}/actividades/{numeroEdt}/subactividades` | Crear subactividad |
| `POST` | `/api/v1/proyectos/{id}/actividades/{numeroEdt}/activar` | Activar actividad (`EN_EJECUCION`) |
| `POST` | `/api/v1/proyectos/{id}/actividades/{numeroEdt}/finalizar` | Completar actividad (`COMPLETADA`) |
| `PUT` | `/api/v1/proyectos/{id}/actividades/{numeroEdt}/dependencia` | Asignar o reemplazar dependencia FS |
| `DELETE` | `/api/v1/proyectos/{id}/actividades/{numeroEdt}/dependencia` | Quitar dependencia |

---

## Ejecución local

### Opción 1: Docker Compose (recomendado)

```bash
cp .env.example .env
docker compose up --build
```

Servicios disponibles:

* Frontend: `http://localhost:3000`
* Backend API: `http://localhost:8080/api/v1`
* Swagger UI: `http://localhost:8080/swagger-ui.html`
* PostgreSQL: `localhost:5432`

### Opción 2: ejecución directa sin Docker

Backend (desde `backend/`):

```bash
./gradlew bootRun      # Inicia la API REST en http://localhost:8080 (H2 en archivo)
./gradlew run          # Ejecuta la simulación clásica de consola (org.pmtool.app.Main)
```

Frontend (desde `frontend/`):

```bash
npm install
npm run dev            # Inicia Vite en http://localhost:5173 con proxy /api -> :8080
```

---

## Pruebas y validación

Backend (desde `backend/`):

```bash
./gradlew validate     # Spotless, Checkstyle y PMD
./gradlew cucumberTest # Escenarios BDD (Cucumber)
./gradlew build        # Tests unitarios, API, JPA, integración E2E y JaCoCo >= 90%
```

Frontend (desde `frontend/`):

```bash
npm test               # Vitest + Testing Library
npm run build          # Type-check TypeScript + build de producción Vite
```
