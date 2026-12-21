package org.pmtool.persistence.repository;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.pmtool.model.Actividad;
import org.pmtool.model.FinishToStart;
import org.pmtool.model.IDependencia;
import org.pmtool.model.Proyecto;
import org.pmtool.persistence.entity.ActividadEntity;
import org.pmtool.persistence.entity.ActividadId;
import org.pmtool.persistence.entity.ProyectoEntity;
import org.pmtool.repository.ProyectoRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
@Transactional
public class JpaProyectoRepository implements ProyectoRepository {

  private final SpringDataProyectoRepository proyectoJpa;
  private final SpringDataActividadRepository actividadJpa;

  public JpaProyectoRepository(
      SpringDataProyectoRepository proyectoJpa, SpringDataActividadRepository actividadJpa) {
    this.proyectoJpa = proyectoJpa;
    this.actividadJpa = actividadJpa;
  }

  @Override
  public Proyecto save(Proyecto proyecto) {
    if (proyecto == null) {
      throw new IllegalArgumentException("El proyecto no puede ser nulo");
    }

    ProyectoEntity entity = proyectoJpa.findById(proyecto.getId()).orElseGet(ProyectoEntity::new);
    entity.setId(proyecto.getId());
    entity.setNombre(proyecto.getNombre());
    entity.setFechaInicioPlanificada(proyecto.getFechaInicioPlanificada());
    entity.setFechaFinPlanificada(proyecto.getFechaFinPlanificada());
    entity.setFechaInicioReal(proyecto.getFechaInicioReal());
    entity.setFechaFinReal(proyecto.getFechaFinReal());
    entity.setHorasEstimadas(proyecto.getTotalHorasEstimadas());
    entity.setPresupuesto(proyecto.getPresupuesto());
    entity.setEstado(proyecto.getEstado());

    ProyectoEntity savedProyecto = proyectoJpa.saveAndFlush(entity);
    Long proyectoNumero = savedProyecto.getNumero();
    proyecto.setNumero(proyectoNumero);

    // Sincronizar actividades de forma segura frente a FKs auto-referenciadas
    actividadJpa.clearDependenciasByProyectoNumero(proyectoNumero);
    actividadJpa.clearParentsByProyectoNumero(proyectoNumero);
    actividadJpa.deleteByIdProyectoNumero(proyectoNumero);
    actividadJpa.flush();

    List<ActividadEntity> entidadesOrdenadas = new ArrayList<>();
    Map<String, IDependencia> dependenciasPendientes = new HashMap<>();
    recolectarActividades(
        proyectoNumero,
        proyecto.getActividades(),
        null,
        entidadesOrdenadas,
        dependenciasPendientes);

    if (!entidadesOrdenadas.isEmpty()) {
      actividadJpa.saveAllAndFlush(entidadesOrdenadas);

      if (!dependenciasPendientes.isEmpty()) {
        for (ActividadEntity actEntity : entidadesOrdenadas) {
          IDependencia dep = dependenciasPendientes.get(actEntity.getId().getNumeroEdt());
          if (dep != null) {
            actEntity.setPredecesoraNumeroEdt(dep.getPredecesora().getNumeroEDT());
            actEntity.setLeadLag(dep.getLeadLag());
          }
        }
        actividadJpa.saveAllAndFlush(entidadesOrdenadas);
      }
    }

    return proyecto;
  }

  private void recolectarActividades(
      Long proyectoNumero,
      List<Actividad> actividades,
      String parentNumeroEdt,
      List<ActividadEntity> destino,
      Map<String, IDependencia> dependenciasPendientes) {
    for (Actividad actividad : actividades) {
      ActividadEntity entity = new ActividadEntity();
      entity.setId(new ActividadId(proyectoNumero, actividad.getNumeroEDT()));
      entity.setNombre(actividad.getNombre());
      entity.setDuracionDias(actividad.getDuracionDias());
      entity.setFechaInicioPlanificada(actividad.getFechaInicioPlanificada());
      entity.setFechaFinPlanificada(actividad.getFechaFinPlanificada());
      entity.setFechaInicioReal(actividad.getFechaInicioReal());
      entity.setFechaFinReal(actividad.getFechaFinReal());
      entity.setEstado(actividad.getEstado());
      entity.setParentNumeroEdt(parentNumeroEdt);
      destino.add(entity);

      if (actividad.getDependencia() != null) {
        dependenciasPendientes.put(actividad.getNumeroEDT(), actividad.getDependencia());
      }

      recolectarActividades(
          proyectoNumero,
          actividad.getSubactividades(),
          actividad.getNumeroEDT(),
          destino,
          dependenciasPendientes);
    }
  }

  @Override
  @Transactional(readOnly = true)
  public Optional<Proyecto> findById(UUID id) {
    return proyectoJpa.findById(id).map(this::toDomain);
  }

  @Override
  @Transactional(readOnly = true)
  public Optional<Proyecto> findByNombre(String nombre) {
    return proyectoJpa.findByNombre(nombre).map(this::toDomain);
  }

  @Override
  @Transactional(readOnly = true)
  public List<Proyecto> findAll() {
    List<ProyectoEntity> entidades = proyectoJpa.findAll();
    entidades.sort(Comparator.comparing(ProyectoEntity::getNumero));
    List<Proyecto> proyectos = new ArrayList<>(entidades.size());
    for (ProyectoEntity entity : entidades) {
      proyectos.add(toDomain(entity));
    }
    return proyectos;
  }

  @Override
  @Transactional(readOnly = true)
  public boolean existsAny() {
    return proyectoJpa.count() > 0;
  }

  @Override
  public void delete(UUID id) {
    proyectoJpa
        .findById(id)
        .ifPresent(
            entity -> {
              Long numero = entity.getNumero();
              actividadJpa.clearDependenciasByProyectoNumero(numero);
              actividadJpa.clearParentsByProyectoNumero(numero);
              actividadJpa.deleteByIdProyectoNumero(numero);
              actividadJpa.flush();
              proyectoJpa.delete(entity);
              proyectoJpa.flush();
            });
  }

  private Proyecto toDomain(ProyectoEntity entity) {
    List<ActividadEntity> actEntities =
        new ArrayList<>(actividadJpa.findByIdProyectoNumero(entity.getNumero()));
    actEntities.sort((a, b) -> compararEdt(a.getId().getNumeroEdt(), b.getId().getNumeroEdt()));

    Map<String, Actividad> mapaActividades = new HashMap<>();
    for (ActividadEntity ae : actEntities) {
      Actividad actividad =
          Actividad.reconstituir(
              ae.getId().getNumeroEdt(),
              ae.getNombre(),
              ae.getDuracionDias(),
              ae.getEstado(),
              ae.getFechaInicioPlanificada(),
              ae.getFechaFinPlanificada(),
              ae.getFechaInicioReal(),
              ae.getFechaFinReal());
      mapaActividades.put(ae.getId().getNumeroEdt(), actividad);
    }

    List<Actividad> raices = new ArrayList<>();
    for (ActividadEntity ae : actEntities) {
      Actividad actual = mapaActividades.get(ae.getId().getNumeroEdt());
      String parentEdt = ae.getParentNumeroEdt();
      if (parentEdt == null) {
        raices.add(actual);
      } else {
        Actividad padre = mapaActividades.get(parentEdt);
        if (padre != null) {
          padre.agregarSubactividadReconstituida(actual);
        } else {
          raices.add(actual);
        }
      }
    }

    for (ActividadEntity ae : actEntities) {
      String predEdt = ae.getPredecesoraNumeroEdt();
      if (predEdt != null) {
        Actividad actual = mapaActividades.get(ae.getId().getNumeroEdt());
        Actividad predecesora = mapaActividades.get(predEdt);
        if (predecesora != null) {
          int leadLag = ae.getLeadLag() != null ? ae.getLeadLag() : 0;
          actual.asignarDependenciaReconstituida(new FinishToStart(predecesora, leadLag));
        }
      }
    }

    return Proyecto.reconstituir(
        entity.getId(),
        entity.getNumero(),
        entity.getNombre(),
        entity.getHorasEstimadas(),
        entity.getPresupuesto(),
        entity.getEstado(),
        entity.getFechaInicioPlanificada(),
        entity.getFechaFinPlanificada(),
        entity.getFechaInicioReal(),
        entity.getFechaFinReal(),
        raices);
  }

  private int compararEdt(String edtA, String edtB) {
    String[] partesA = edtA.split("\\.");
    String[] partesB = edtB.split("\\.");
    int minLen = Math.min(partesA.length, partesB.length);
    for (int i = 0; i < minLen; i++) {
      int cmp = Integer.compare(Integer.parseInt(partesA[i]), Integer.parseInt(partesB[i]));
      if (cmp != 0) {
        return cmp;
      }
    }
    return Integer.compare(partesA.length, partesB.length);
  }
}
