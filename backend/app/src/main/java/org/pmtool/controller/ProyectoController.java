package org.pmtool.controller;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.pmtool.dto.request.CrearProyectoRequest;
import org.pmtool.dto.request.PlanificarProyectoRequest;
import org.pmtool.dto.response.ProyectoDetalleResponse;
import org.pmtool.dto.response.ProyectoResumenResponse;
import org.pmtool.service.ProyectoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/proyectos")
public class ProyectoController {

  private final ProyectoService proyectoService;

  public ProyectoController(ProyectoService proyectoService) {
    this.proyectoService = proyectoService;
  }

  @GetMapping
  public ResponseEntity<List<ProyectoResumenResponse>> listarProyectos(
      @RequestParam(required = false) String estado,
      @RequestParam(required = false) String nombre) {
    return ResponseEntity.ok(proyectoService.listarProyectos(estado, nombre));
  }

  @PostMapping
  public ResponseEntity<ProyectoDetalleResponse> crearProyecto(
      @Valid @RequestBody CrearProyectoRequest request) {
    return ResponseEntity.status(HttpStatus.CREATED).body(proyectoService.crearProyecto(request));
  }

  @GetMapping("/{id}")
  public ResponseEntity<ProyectoDetalleResponse> obtenerProyecto(@PathVariable UUID id) {
    return ResponseEntity.ok(proyectoService.obtenerProyecto(id));
  }

  @PostMapping("/{id}/planificar")
  public ResponseEntity<ProyectoDetalleResponse> planificarProyecto(
      @PathVariable UUID id, @Valid @RequestBody PlanificarProyectoRequest request) {
    return ResponseEntity.ok(proyectoService.planificarProyecto(id, request));
  }

  @PostMapping("/{id}/finalizar")
  public ResponseEntity<ProyectoDetalleResponse> finalizarProyecto(@PathVariable UUID id) {
    return ResponseEntity.ok(proyectoService.finalizarProyecto(id));
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Void> eliminarProyecto(@PathVariable UUID id) {
    proyectoService.eliminarProyecto(id);
    return ResponseEntity.noContent().build();
  }
}
