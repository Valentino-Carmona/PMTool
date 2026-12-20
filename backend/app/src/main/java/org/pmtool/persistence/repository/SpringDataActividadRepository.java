package org.pmtool.persistence.repository;

import java.util.List;
import org.pmtool.persistence.entity.ActividadEntity;
import org.pmtool.persistence.entity.ActividadId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SpringDataActividadRepository extends JpaRepository<ActividadEntity, ActividadId> {

  List<ActividadEntity> findByIdProyectoNumero(Long proyectoNumero);

  @Modifying
  @Query(
      "UPDATE ActividadEntity a SET a.predecesoraNumeroEdt = NULL, a.leadLag = NULL "
          + "WHERE a.id.proyectoNumero = :proyectoNumero")
  void clearDependenciasByProyectoNumero(@Param("proyectoNumero") Long proyectoNumero);

  @Modifying
  @Query(
      "UPDATE ActividadEntity a SET a.parentNumeroEdt = NULL "
          + "WHERE a.id.proyectoNumero = :proyectoNumero")
  void clearParentsByProyectoNumero(@Param("proyectoNumero") Long proyectoNumero);

  void deleteByIdProyectoNumero(Long proyectoNumero);
}
