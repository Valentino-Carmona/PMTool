package org.pmtool.config;

import java.time.LocalDate;
import org.pmtool.manager.GerentePortafolio;
import org.pmtool.manager.GerenteProyecto;
import org.pmtool.model.Actividad;
import org.pmtool.model.Proyecto;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(name = "pmtool.seed.enabled", havingValue = "true")
public class DataSeeder implements ApplicationRunner {

  private final GerentePortafolio gerentePortafolio;
  private final GerenteProyecto gerenteProyecto;

  public DataSeeder(GerentePortafolio gerentePortafolio, GerenteProyecto gerenteProyecto) {
    this.gerentePortafolio = gerentePortafolio;
    this.gerenteProyecto = gerenteProyecto;
  }

  @Override
  @Transactional
  public void run(ApplicationArguments args) {
    if (!gerentePortafolio.getProyectos().isEmpty()) {
      return;
    }
    seedProyectoEjemplo();
    seedCocaColaChatbot();
    seedMlAgents();
  }

  private void seedProyectoEjemplo() {
    Proyecto proyecto = gerentePortafolio.crearProyecto("Proyecto Ejemplo", 500, 100000);
    Actividad planificacion =
        gerenteProyecto.crearActividad(proyecto, "Planificación del proyecto", 0);
    Actividad definicionReq =
        gerenteProyecto.crearSubActividad(planificacion, "Definir requisitos", 3);
    Actividad disenoUI = gerenteProyecto.crearSubActividad(planificacion, "Diseñar la UI/UX", 2);

    Actividad desarrollo = gerenteProyecto.crearActividad(proyecto, "Desarrollo", 0);
    Actividad implementacion =
        gerenteProyecto.crearSubActividad(desarrollo, "Implementar funcionalidad", 5);
    Actividad entorno =
        gerenteProyecto.crearSubActividad(desarrollo, "Preparar entorno de despliegue", 2);

    Actividad cierre = gerenteProyecto.crearActividad(proyecto, "Cierre del proyecto", 0);
    Actividad despliegue = gerenteProyecto.crearSubActividad(cierre, "Desplegar aplicación", 1);
    Actividad capacitacion = gerenteProyecto.crearSubActividad(cierre, "Capacitar a usuarios", 2);

    gerenteProyecto.configurarDependencia(disenoUI, definicionReq, 0);
    gerenteProyecto.configurarDependencia(implementacion, disenoUI, 0);
    gerenteProyecto.configurarDependencia(entorno, definicionReq, 2);
    gerenteProyecto.configurarDependencia(despliegue, entorno, 0);
    gerenteProyecto.configurarDependencia(capacitacion, despliegue, -1);

    gerenteProyecto.planificarProyecto(proyecto, LocalDate.of(2025, 9, 1));
  }

  private void seedCocaColaChatbot() {
    Proyecto proyecto = gerentePortafolio.crearProyecto("CC1001 - Coca Cola Chatbot", 1000, 250000);

    Actividad planificacion =
        gerenteProyecto.crearActividad(proyecto, "Planificación del Chatbot", 0);
    Actividad definirReq =
        gerenteProyecto.crearSubActividad(planificacion, "Definir Requisitos del Chatbot", 0);
    Actividad reunionStake =
        gerenteProyecto.crearSubActividad(definirReq, "Reunión con Stakeholders", 2);
    Actividad docReq = gerenteProyecto.crearSubActividad(definirReq, "Documentar Requisitos", 2);

    Actividad disenoTec = gerenteProyecto.crearSubActividad(planificacion, "Diseño Técnico", 0);
    Actividad disenoBD = gerenteProyecto.crearSubActividad(disenoTec, "Diseño Base de Datos", 3);
    Actividad disenoAPI = gerenteProyecto.crearSubActividad(disenoTec, "Diseño API", 2);

    Actividad desarrollo = gerenteProyecto.crearActividad(proyecto, "Desarrollo del Chatbot", 0);
    Actividad backend = gerenteProyecto.crearSubActividad(desarrollo, "Implementación Backend", 0);
    Actividad configServ = gerenteProyecto.crearSubActividad(backend, "Configurar Servidores", 1);
    Actividad logicaChatbot =
        gerenteProyecto.crearSubActividad(backend, "Desarrollar Lógica del Chatbot", 4);

    Actividad frontend =
        gerenteProyecto.crearSubActividad(desarrollo, "Implementación Frontend", 0);
    Actividad disenoUI =
        gerenteProyecto.crearSubActividad(frontend, "Diseñar Interfaz de Usuario", 3);
    Actividad integrarBackend =
        gerenteProyecto.crearSubActividad(frontend, "Integrar con Backend", 2);

    Actividad pruebas = gerenteProyecto.crearActividad(proyecto, "Pruebas y Validación", 0);
    Actividad unitarias = gerenteProyecto.crearSubActividad(pruebas, "Pruebas Unitarias", 0);
    Actividad backendTest = gerenteProyecto.crearSubActividad(unitarias, "Pruebas Backend", 2);
    Actividad frontendTest = gerenteProyecto.crearSubActividad(unitarias, "Pruebas Frontend", 1);
    Actividad integracion = gerenteProyecto.crearSubActividad(pruebas, "Pruebas de Integración", 4);

    Actividad despliegue = gerenteProyecto.crearActividad(proyecto, "Despliegue y Lanzamiento", 0);
    Actividad prod =
        gerenteProyecto.crearSubActividad(despliegue, "Preparar Entorno de Producción", 2);
    Actividad lanzamiento =
        gerenteProyecto.crearSubActividad(despliegue, "Lanzamiento Controlado", 1);

    gerenteProyecto.configurarDependencia(docReq, reunionStake, 1);
    gerenteProyecto.configurarDependencia(disenoBD, docReq, 0);
    gerenteProyecto.configurarDependencia(disenoAPI, disenoBD, -1);
    gerenteProyecto.configurarDependencia(configServ, disenoAPI, 1);
    gerenteProyecto.configurarDependencia(logicaChatbot, reunionStake, 0);
    gerenteProyecto.configurarDependencia(disenoUI, disenoBD, 0);
    gerenteProyecto.configurarDependencia(integrarBackend, disenoUI, -1);
    gerenteProyecto.configurarDependencia(backendTest, integrarBackend, 0);
    gerenteProyecto.configurarDependencia(frontendTest, backendTest, 1);
    gerenteProyecto.configurarDependencia(integracion, unitarias, 4);
    gerenteProyecto.configurarDependencia(prod, integracion, 0);
    gerenteProyecto.configurarDependencia(lanzamiento, prod, -1);

    gerenteProyecto.planificarProyecto(proyecto, LocalDate.of(2025, 9, 1));
  }

  private void seedMlAgents() {
    Proyecto proyecto = gerentePortafolio.crearProyecto("ML2002 - ML Agents", 900, 180000);

    Actividad planificacion =
        gerenteProyecto.crearActividad(proyecto, "Planificación de Agentes Inteligentes", 0);
    Actividad definicionModelos =
        gerenteProyecto.crearSubActividad(planificacion, "Definición de Modelos", 0);
    Actividad reunionCiencia =
        gerenteProyecto.crearSubActividad(
            definicionModelos, "Reunión con Equipo de Ciencia de Datos", 2);
    Actividad seleccionAlg =
        gerenteProyecto.crearSubActividad(definicionModelos, "Selección de Algoritmos", 3);
    Actividad docTecnica =
        gerenteProyecto.crearSubActividad(definicionModelos, "Documentación Técnica", 2);

    Actividad disenoArq =
        gerenteProyecto.crearSubActividad(planificacion, "Diseño Arquitectónico", 0);
    Actividad disenoPipeline =
        gerenteProyecto.crearSubActividad(disenoArq, "Diseño del Pipeline de Datos", 4);
    Actividad disenoApiInf =
        gerenteProyecto.crearSubActividad(disenoArq, "Diseño de la API de Inferencia", 3);
    Actividad disenoModuloMon =
        gerenteProyecto.crearSubActividad(disenoArq, "Diseño del Módulo de Monitoreo", 2);

    Actividad desarrollo = gerenteProyecto.crearActividad(proyecto, "Desarrollo de Agentes", 0);
    Actividad impModelo =
        gerenteProyecto.crearSubActividad(desarrollo, "Implementación del Modelo", 0);
    Actividad preprocDatos =
        gerenteProyecto.crearSubActividad(impModelo, "Preprocesamiento de Datos", 5);
    Actividad entrenamiento =
        gerenteProyecto.crearSubActividad(impModelo, "Entrenamiento del Modelo", 5);
    Actividad validacion = gerenteProyecto.crearSubActividad(impModelo, "Validación del Modelo", 3);
    Actividad optimizacion =
        gerenteProyecto.crearSubActividad(impModelo, "Optimización de Hiperparámetros", 4);

    Actividad impFrontend =
        gerenteProyecto.crearSubActividad(desarrollo, "Implementación del Frontend", 0);
    Actividad disenoInterfaz =
        gerenteProyecto.crearSubActividad(impFrontend, "Diseño de la Interfaz de Control", 3);
    Actividad desarrolloDashboard =
        gerenteProyecto.crearSubActividad(impFrontend, "Desarrollo del Dashboard", 4);
    Actividad integracionBackend =
        gerenteProyecto.crearSubActividad(impFrontend, "Integración con Backend", 2);
    Actividad pruebasUsabilidad =
        gerenteProyecto.crearSubActividad(impFrontend, "Pruebas de Usabilidad", 2);

    Actividad pruebas = gerenteProyecto.crearActividad(proyecto, "Pruebas y Validación", 0);
    Actividad pruebasRendimiento =
        gerenteProyecto.crearSubActividad(pruebas, "Pruebas de Rendimiento", 0);
    Actividad pruebasLatencia =
        gerenteProyecto.crearSubActividad(pruebasRendimiento, "Pruebas de Latencia", 3);
    Actividad pruebasEscalabilidad =
        gerenteProyecto.crearSubActividad(pruebasRendimiento, "Pruebas de Escalabilidad", 4);
    Actividad pruebasPrecision =
        gerenteProyecto.crearSubActividad(pruebasRendimiento, "Pruebas de Precisión", 2);
    Actividad pruebasSeguridad =
        gerenteProyecto.crearSubActividad(pruebas, "Pruebas de Seguridad", 0);
    Actividad auditoriaCodigo =
        gerenteProyecto.crearSubActividad(pruebasSeguridad, "Auditoría de Código", 3);
    Actividad pruebasInyeccion =
        gerenteProyecto.crearSubActividad(pruebasSeguridad, "Pruebas de Inyección de Datos", 2);

    Actividad despliegue = gerenteProyecto.crearActividad(proyecto, "Despliegue en Producción", 0);
    Actividad prepEntorno =
        gerenteProyecto.crearSubActividad(despliegue, "Preparación de Entorno", 0);
    Actividad configServCloud =
        gerenteProyecto.crearSubActividad(prepEntorno, "Configuración de Servidores Cloud", 3);
    Actividad despliegueModelo =
        gerenteProyecto.crearSubActividad(prepEntorno, "Despliegue del Modelo", 2);
    Actividad despliegueFrontend =
        gerenteProyecto.crearSubActividad(prepEntorno, "Despliegue del Frontend", 1);

    Actividad lanzamiento = gerenteProyecto.crearSubActividad(despliegue, "Lanzamiento", 0);
    Actividad lanzamientoBeta =
        gerenteProyecto.crearSubActividad(lanzamiento, "Lanzamiento en Fase Beta", 2);
    Actividad monitoreoInicial =
        gerenteProyecto.crearSubActividad(lanzamiento, "Monitoreo Inicial", 3);
    Actividad lanzamientoGlobal =
        gerenteProyecto.crearSubActividad(lanzamiento, "Lanzamiento Global", 1);

    gerenteProyecto.configurarDependencia(seleccionAlg, reunionCiencia, 1);
    gerenteProyecto.configurarDependencia(docTecnica, seleccionAlg, 0);
    gerenteProyecto.configurarDependencia(disenoPipeline, docTecnica, 0);
    gerenteProyecto.configurarDependencia(disenoApiInf, disenoPipeline, -1);
    gerenteProyecto.configurarDependencia(disenoModuloMon, disenoApiInf, 2);
    gerenteProyecto.configurarDependencia(preprocDatos, disenoPipeline, 0);
    gerenteProyecto.configurarDependencia(entrenamiento, preprocDatos, 0);
    gerenteProyecto.configurarDependencia(validacion, entrenamiento, -1);
    gerenteProyecto.configurarDependencia(optimizacion, validacion, 1);
    gerenteProyecto.configurarDependencia(disenoInterfaz, disenoApiInf, 0);
    gerenteProyecto.configurarDependencia(desarrolloDashboard, disenoInterfaz, -1);
    gerenteProyecto.configurarDependencia(integracionBackend, desarrolloDashboard, 1);
    gerenteProyecto.configurarDependencia(pruebasUsabilidad, integracionBackend, 0);
    gerenteProyecto.configurarDependencia(pruebasLatencia, pruebasUsabilidad, 0);
    gerenteProyecto.configurarDependencia(pruebasEscalabilidad, pruebasLatencia, 1);
    gerenteProyecto.configurarDependencia(pruebasPrecision, pruebasEscalabilidad, -2);
    gerenteProyecto.configurarDependencia(auditoriaCodigo, optimizacion, 0);
    gerenteProyecto.configurarDependencia(pruebasInyeccion, auditoriaCodigo, 0);
    gerenteProyecto.configurarDependencia(configServCloud, pruebasPrecision, 0);
    gerenteProyecto.configurarDependencia(despliegueModelo, configServCloud, -1);
    gerenteProyecto.configurarDependencia(despliegueFrontend, despliegueModelo, 1);
    gerenteProyecto.configurarDependencia(lanzamientoBeta, despliegueFrontend, 0);
    gerenteProyecto.configurarDependencia(monitoreoInicial, lanzamientoBeta, -1);
    gerenteProyecto.configurarDependencia(lanzamientoGlobal, monitoreoInicial, 2);

    gerenteProyecto.planificarProyecto(proyecto, LocalDate.of(2025, 10, 1));
  }
}
