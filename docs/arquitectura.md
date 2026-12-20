# Arquitectura del sistema PMTool (modelo C4)

Actualizado el 20/12/2026.

Este documento describe la arquitectura de PMTool mediante el modelo C4, reflejando la evolución desde el motor de dominio en Java hacia una arquitectura full-stack con frontend SPA, API REST en Spring Boot 3 y persistencia relacional gestionada con Flyway.

---

## Nivel 1: diagrama de contexto

![Diagrama de Contexto](./img/Diagrama_De_Contexto.png)

```plantuml
@startuml
!includeurl https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Context.puml

Person(GPf, "Gerente de Portafolio", "Crea y supervisa proyectos en el portafolio")
Person(GPr, "Gerente de Proyecto", "Planifica actividades, define dependencias y monitorea avance")

System(PMTool, "PMTool", "Herramienta web para gestión de portafolios, proyectos y actividades jerárquicas EDT")

Rel(GPf, PMTool, "Crea y supervisa proyectos en el portafolio")
Rel(GPr, PMTool, "Planifica el proyecto, su EDT, dependencias y estados")
@enduml
```

### Actores principales

* **Gerente de Portafolio**: crea y supervisa los proyectos del portafolio, controlando presupuesto, horas estimadas y estado global.
* **Gerente de Proyecto**: planifica fechas de inicio, construye la estructura EDT multinivel, gestiona dependencias `Finish-to-Start` con `lead/lag`, controla estados de actividades y finaliza proyectos.

La separación de roles se expone en el frontend mediante un selector de rol activo (`Vista completa`, `Gerente de Portafolio`, `Gerente de Proyecto`) sin introducir autenticación fuera de los requisitos del dominio.

---

## Nivel 2: diagrama de contenedores

```plantuml
@startuml
!includeurl https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Container.puml

Person(GPf, "Gerente de Portafolio")
Person(GPr, "Gerente de Proyecto")

System_Boundary(s1, "PMTool") {
    Container(Frontend, "Frontend Web (SPA)", "React 19, TypeScript, Vite, Tailwind CSS", "Interfaz oscura developer-first con vistas de Portafolio, EDT, Gantt y Dependencias FS")
    Container(Api, "Backend API REST", "Java 21, Spring Boot 3, Gradle", "Controladores REST (/api/v1), servicios, mappers, validación y OpenAPI/Swagger UI")
    Container(Domain, "Capa de Dominio y Managers", "Java 21", "Proyecto, Actividad, FinishToStart, Duracion, NumeroEDT, ValidadorCiclosDependencias, GerentePortafolio, GerenteProyecto")
    ContainerDb(Db, "Base de Datos Relacional", "PostgreSQL 16 / H2 + Flyway", "Esquema normalizado en 3FN (proyecto y actividad con FKs compuestas)")
}

GPf --> Frontend : Usa (rol Gerente de Portafolio)
GPr --> Frontend : Usa (rol Gerente de Proyecto)
Frontend --> Api : Consume JSON sobre HTTP (/api/v1)
Api --> Domain : Orquesta casos de uso
Api --> Db : Persiste y rehidrata mediante Spring Data JPA
@enduml
```

---

## Arquitectura en capas

El repositorio se divide en dos módulos independientes bajo la raíz del proyecto:

### Backend (`backend/`)

Conserva el motor de dominio original de Java 21 con Gradle y suma capas inspiradas en arquitectura por responsabilidades:

* **Dominio (`org.pmtool.model`, `org.pmtool.validation`)**: entidades (`Proyecto`, `Actividad`), value objects (`NumeroEDT`, `Duracion`), dependencia `FinishToStart` y validación de ciclos sin acoplamiento a Spring ni JPA.
* **Orquestación (`org.pmtool.manager`)**: `GerentePortafolio` y `GerenteProyecto` coordinan las operaciones del dominio sobre el puerto `ProyectoRepository`.
* **Persistencia (`org.pmtool.persistence`)**: entidades JPA, repositorios Spring Data, adaptador `JpaProyectoRepository` y migración Flyway `V1__create_pmtool_schema.sql` fiel al modelo 3FN de [bd.md](./bd.md).
* **API REST (`org.pmtool.controller`, `service`, `dto`, `mapper`, `exception`, `config`)**: exposición HTTP en `/api/v1`, validación Bean Validation, manejo centralizado de errores (`ErrorResponse`), OpenAPI/Swagger UI y carga inicial idempotente de los tres proyectos de ejemplo (`DataSeeder`).
* **Doble punto de entrada**: `./gradlew run` conserva la simulación de consola en `org.pmtool.app.Main`, mientras que `./gradlew bootRun` y el JAR ejecutable `pmtool-backend.jar` inician `org.pmtool.PmtoolApiApplication`.

### Frontend (`frontend/`)

Aplicación SPA desarrollada con React 19, TypeScript, Vite, Tailwind CSS v4, TanStack Query y React Router:

* **Sistema visual**: paleta oscura developer-first definida en `frontend/src/styles/tokens.css`, tipografía `Geist` y `DM Mono`, elevación flat con bordes de `1px` y criterios WCAG 2.2 AA.
* **Cobertura funcional**: Portafolio con KPIs y filtros, alta de proyecto, detalle de proyecto con pestañas de Estructura EDT expandible, Cronograma Gantt proporcional y Dependencias FS con `lead/lag`, y detalle individual de actividad.
