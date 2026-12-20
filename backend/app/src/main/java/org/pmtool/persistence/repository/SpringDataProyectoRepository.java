package org.pmtool.persistence.repository;

import java.util.Optional;
import java.util.UUID;
import org.pmtool.persistence.entity.ProyectoEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpringDataProyectoRepository extends JpaRepository<ProyectoEntity, Long> {

  Optional<ProyectoEntity> findById(UUID id);

  Optional<ProyectoEntity> findByNombre(String nombre);
}
