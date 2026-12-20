package org.pmtool.persistence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class ActividadId implements Serializable {

  private static final long serialVersionUID = 1L;

  @Column(name = "proyecto_numero", nullable = false)
  private Long proyectoNumero;

  @Column(name = "numero_edt", nullable = false, length = 64)
  private String numeroEdt;

  public ActividadId() {}

  public ActividadId(Long proyectoNumero, String numeroEdt) {
    this.proyectoNumero = proyectoNumero;
    this.numeroEdt = numeroEdt;
  }

  public Long getProyectoNumero() {
    return proyectoNumero;
  }

  public void setProyectoNumero(Long proyectoNumero) {
    this.proyectoNumero = proyectoNumero;
  }

  public String getNumeroEdt() {
    return numeroEdt;
  }

  public void setNumeroEdt(String numeroEdt) {
    this.numeroEdt = numeroEdt;
  }

  @Override
  public boolean equals(Object o) {
    if (this == o) {
      return true;
    }
    if (o == null || getClass() != o.getClass()) {
      return false;
    }
    ActividadId that = (ActividadId) o;
    return Objects.equals(proyectoNumero, that.proyectoNumero)
        && Objects.equals(numeroEdt, that.numeroEdt);
  }

  @Override
  public int hashCode() {
    return Objects.hash(proyectoNumero, numeroEdt);
  }
}
