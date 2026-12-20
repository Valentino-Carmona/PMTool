package org.pmtool.persistence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.UUID;
import org.pmtool.model.Proyecto.EstadoProyecto;

@Entity
@Table(name = "proyecto")
public class ProyectoEntity {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "numero")
  private Long numero;

  @Column(name = "id", nullable = false, unique = true)
  private UUID id;

  @Column(name = "nombre", nullable = false, unique = true)
  private String nombre;

  @Column(name = "fecha_inicio_planificada")
  private LocalDate fechaInicioPlanificada;

  @Column(name = "fecha_fin_planificada")
  private LocalDate fechaFinPlanificada;

  @Column(name = "fecha_inicio_real")
  private LocalDate fechaInicioReal;

  @Column(name = "fecha_fin_real")
  private LocalDate fechaFinReal;

  @Column(name = "horas_estimadas", nullable = false)
  private int horasEstimadas;

  @Column(name = "presupuesto", nullable = false)
  private double presupuesto;

  @Enumerated(EnumType.STRING)
  @Column(name = "estado", nullable = false, length = 32)
  private EstadoProyecto estado;

  public ProyectoEntity() {}

  public Long getNumero() {
    return numero;
  }

  public void setNumero(Long numero) {
    this.numero = numero;
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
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

  public void setFechaInicioReal(LocalDate fechaInicioReal) {
    this.fechaInicioReal = fechaInicioReal;
  }

  public LocalDate getFechaFinReal() {
    return fechaFinReal;
  }

  public void setFechaFinReal(LocalDate fechaFinReal) {
    this.fechaFinReal = fechaFinReal;
  }

  public int getHorasEstimadas() {
    return horasEstimadas;
  }

  public void setHorasEstimadas(int horasEstimadas) {
    this.horasEstimadas = horasEstimadas;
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
}
