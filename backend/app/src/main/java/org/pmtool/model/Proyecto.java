package org.pmtool.model;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

public class Proyecto {
  private final UUID id;
  private Long numero;
  private String nombre;
  private LocalDate fechaInicioPlanificada;
  private LocalDate fechaFinPlanificada;
  private LocalDate fechaInicioReal;
  private LocalDate fechaFinReal;
  private int totalHorasEstimadas;
  private double presupuesto;
  private EstadoProyecto estado;
  private List<Actividad> actividades;

  public enum EstadoProyecto {
    PLANIFICADO,
    EN_CURSO,
    FINALIZADO;
  }

  public Proyecto(String nombre, int totalHorasEstimadas, double presupuesto) {
    this(UUID.randomUUID(), null, nombre, totalHorasEstimadas, presupuesto);
  }

  private Proyecto(
      UUID id, Long numero, String nombre, int totalHorasEstimadas, double presupuesto) {
    this.id = Objects.requireNonNull(id, "El id del proyecto no puede ser nulo");
    this.numero = numero;
    this.nombre = nombre;
    this.totalHorasEstimadas = totalHorasEstimadas;
    this.presupuesto = presupuesto;
    this.estado = EstadoProyecto.PLANIFICADO;
    this.actividades = new ArrayList<>();
  }

  public static Proyecto reconstituir(
      UUID id,
      Long numero,
      String nombre,
      int totalHorasEstimadas,
      double presupuesto,
      EstadoProyecto estado,
      LocalDate fechaInicioPlanificada,
      LocalDate fechaFinPlanificada,
      LocalDate fechaInicioReal,
      LocalDate fechaFinReal,
      List<Actividad> actividades) {
    Proyecto proyecto = new Proyecto(id, numero, nombre, totalHorasEstimadas, presupuesto);
    proyecto.estado = estado != null ? estado : EstadoProyecto.PLANIFICADO;
    proyecto.fechaInicioPlanificada = fechaInicioPlanificada;
    proyecto.fechaFinPlanificada = fechaFinPlanificada;
    proyecto.fechaInicioReal = fechaInicioReal;
    proyecto.fechaFinReal = fechaFinReal;
    if (actividades != null) {
      proyecto.actividades.addAll(actividades);
    }
    return proyecto;
  }

  public void planificarProyecto(LocalDate fechaInicio) {
    if (this.estado != EstadoProyecto.PLANIFICADO) {
      throw new IllegalStateException(
          "El proyecto debe estar planificado para poder estar en curso");
    }

    if (fechaInicio == null) {
      throw new IllegalArgumentException("La fecha de inicio no puede ser nula");
    }

    this.fechaInicioPlanificada = fechaInicio;
    this.fechaInicioReal = fechaInicio;
    this.estado = EstadoProyecto.EN_CURSO;

    recalcularCronograma();
  }

  public void recalcularCronograma() {
    if (this.fechaInicioPlanificada == null) {
      return;
    }

    Set<Actividad> calculadas = Collections.newSetFromMap(new IdentityHashMap<>());
    Set<Actividad> enProceso = Collections.newSetFromMap(new IdentityHashMap<>());

    for (Actividad actividad : actividades) {
      actividad.calcularFechasPlanificadas(this.fechaInicioPlanificada, calculadas, enProceso);
    }

    this.fechaFinPlanificada =
        actividades.stream()
            .map(Actividad::getFechaFinPlanificada)
            .filter(Objects::nonNull)
            .max(LocalDate::compareTo)
            .orElse(this.fechaInicioPlanificada);
  }

  public Optional<Actividad> buscarActividadPorEDT(String numeroEdt) {
    for (Actividad actividad : actividades) {
      Actividad encontrada = actividad.buscarPorNumeroEDT(numeroEdt);
      if (encontrada != null) {
        return Optional.of(encontrada);
      }
    }
    return Optional.empty();
  }

  public void finalizar() {
    if (this.estado != EstadoProyecto.EN_CURSO) {
      throw new IllegalStateException("El proyecto debe estar en curso para poder finalizarlo");
    }

    for (Actividad actividad : actividades) {
      if (!actividad.isCompletada()) {
        throw new IllegalArgumentException(
            "Para finalizar un proyecto todas sus actividades deben estar completadas");
      }
    }
    this.fechaFinReal = LocalDate.now();
    this.estado = EstadoProyecto.FINALIZADO;
  }

  public boolean igualNombre(String nombre) {
    return this.nombre.equals(nombre);
  }

  public Actividad agregarActividad(String nombre, int duracionDias) {
    if (this.estado == EstadoProyecto.FINALIZADO) {
      throw new IllegalStateException("No se pueden agregar actividades a un proyecto finalizado");
    }

    int nivel = this.actividades.size() + 1;
    Actividad actividad = new Actividad(String.valueOf(nivel), nombre, duracionDias);
    actividades.add(actividad);
    return actividad;
  }

  public List<Actividad> getActividades() {
    return Collections.unmodifiableList(actividades);
  }

  public UUID getId() {
    return id;
  }

  public Long getNumero() {
    return numero;
  }

  public void setNumero(Long numero) {
    this.numero = numero;
  }

  public String getCodigo() {
    return numero != null ? String.format("PRY-%03d", numero) : null;
  }

  public String getNombre() {
    return nombre;
  }

  public void setNombre(String nombre) {
    this.nombre = nombre;
  }

  public LocalDate getFechaInicioPlanificada() {
    return fechaInicioPlanificada;
  }

  public void setFechaInicioPlanificada(LocalDate fechaInicioPlanificada) {
    this.fechaInicioPlanificada = fechaInicioPlanificada;
  }

  public LocalDate getFechaFinPlanificada() {
    return fechaFinPlanificada;
  }

  public void setFechaFinPlanificada(LocalDate fechaFinPlanificada) {
    this.fechaFinPlanificada = fechaFinPlanificada;
  }

  public LocalDate getFechaInicioReal() {
    return fechaInicioReal;
  }

  public LocalDate getFechaFinReal() {
    return fechaFinReal;
  }

  public void setFechaFinReal(LocalDate fechaFinReal) {
    this.fechaFinReal = fechaFinReal;
  }

  public int getTotalHorasEstimadas() {
    return totalHorasEstimadas;
  }

  public void setTotalHorasEstimadas(int totalHorasEstimadas) {
    this.totalHorasEstimadas = totalHorasEstimadas;
  }

  public double getPresupuesto() {
    return presupuesto;
  }

  public void setPresupuesto(double presupuesto) {
    this.presupuesto = presupuesto;
  }

  public EstadoProyecto getEstado() {
    return estado;
  }

  public void setEstado(EstadoProyecto estado) {
    this.estado = estado;
  }

  public boolean isPlanificado() {
    return EstadoProyecto.PLANIFICADO.equals(this.estado);
  }

  public boolean isEnCurso() {
    return EstadoProyecto.EN_CURSO.equals(this.estado);
  }

  public boolean isFinalizado() {
    return EstadoProyecto.FINALIZADO.equals(this.estado);
  }

  @Override
  public String toString() {
    return "Proyecto{"
        + "id="
        + id
        + ", nombre='"
        + nombre
        + '\''
        + ", estado='"
        + estado
        + '\''
        + ", fechaInicioPlanificada="
        + fechaInicioPlanificada
        + '\''
        + ", fechaFinPlanificada="
        + fechaFinPlanificada
        + '\''
        + '}';
  }
}
