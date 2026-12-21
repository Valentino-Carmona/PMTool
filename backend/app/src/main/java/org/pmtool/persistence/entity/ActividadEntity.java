package org.pmtool.persistence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.time.LocalDate;
import org.pmtool.model.Actividad.EstadoActividad;

@Entity
@Table(name = "actividad")
public class ActividadEntity {

  @EmbeddedId private ActividadId id;

  @Column(name = "nombre", nullable = false)
  private String nombre;

  @Column(name = "duracion_dias", nullable = false)
  private int duracionDias;

  @Column(name = "fecha_inicio_planificada")
  private LocalDate fechaInicioPlanificada;

  @Column(name = "fecha_fin_planificada")
  private LocalDate fechaFinPlanificada;

  @Column(name = "fecha_inicio_real")
  private LocalDate fechaInicioReal;

  @Column(name = "fecha_fin_real")
  private LocalDate fechaFinReal;

  @Enumerated(EnumType.STRING)
  @Column(name = "estado", nullable = false, length = 32)
  private EstadoActividad estado;

  @Column(name = "parent_numero_edt", length = 64)
  private String parentNumeroEdt;

  @Column(name = "predecesora_numero_edt", length = 64)
  private String predecesoraNumeroEdt;

  @Column(name = "lead_lag")
  private Integer leadLag;

  public ActividadEntity() {}

  public ActividadId getId() {
    return id;
  }

  public void setId(ActividadId id) {
    this.id = id;
  }

  public String getNombre() {
    return nombre;
  }

  public void setNombre(String nombre) {
    this.nombre = nombre;
  }

  public int getDuracionDias() {
    return duracionDias;
  }

  public void setDuracionDias(int duracionDias) {
    this.duracionDias = duracionDias;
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

  public void setFechaInicioReal(LocalDate fechaInicioReal) {
    this.fechaInicioReal = fechaInicioReal;
  }

  public LocalDate getFechaFinReal() {
    return fechaFinReal;
  }

  public void setFechaFinReal(LocalDate fechaFinReal) {
    this.fechaFinReal = fechaFinReal;
  }

  public EstadoActividad getEstado() {
    return estado;
  }

  public void setEstado(EstadoActividad estado) {
    this.estado = estado;
  }

  public String getParentNumeroEdt() {
    return parentNumeroEdt;
  }

  public void setParentNumeroEdt(String parentNumeroEdt) {
    this.parentNumeroEdt = parentNumeroEdt;
  }

  public String getPredecesoraNumeroEdt() {
    return predecesoraNumeroEdt;
  }

  public void setPredecesoraNumeroEdt(String predecesoraNumeroEdt) {
    this.predecesoraNumeroEdt = predecesoraNumeroEdt;
  }

  public Integer getLeadLag() {
    return leadLag;
  }

  public void setLeadLag(Integer leadLag) {
    this.leadLag = leadLag;
  }
}
