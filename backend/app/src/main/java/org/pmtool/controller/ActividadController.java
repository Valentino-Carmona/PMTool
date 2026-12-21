package org.pmtool.controller;

import jakarta.validation.Valid;
import java.util.UUID;
import org.pmtool.dto.request.ConfigurarDependenciaRequest;
import org.pmtool.dto.request.CrearActividadRequest;
import org.pmtool.dto.response.ActividadResponse;
import org.pmtool.service.ActividadService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/proyectos/{proyectoId}/actividades")
public class ActividadController {

  private final ActividadService actividadService;

  public ActividadController(ActividadService actividadService) {
    this.actividadService = actividadService;
  }

  @PostMapping
  public ResponseEntity<ActividadResponse> crearActividad(
      @PathVariable UUID proyectoId, @Valid @RequestBody CrearActividadRequest request) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(actividadService.crearActividad(proyectoId, request));
  }

  @GetMapping("/{numeroEdt}")
  public ResponseEntity<ActividadResponse> obtenerActividad(
      @PathVariable UUID proyectoId, @PathVariable String numeroEdt) {
    return ResponseEntity.ok(actividadService.obtenerActividad(proyectoId, numeroEdt));
  }

  @PostMapping("/{numeroEdt}/subactividades")
  public ResponseEntity<ActividadResponse> crearSubactividad(
      @PathVariable UUID proyectoId,
      @PathVariable String numeroEdt,
      @Valid @RequestBody CrearActividadRequest request) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(actividadService.crearSubactividad(proyectoId, numeroEdt, request));
  }

  @PostMapping("/{numeroEdt}/activar")
  public ResponseEntity<ActividadResponse> activarActividad(
      @PathVariable UUID proyectoId, @PathVariable String numeroEdt) {
    return ResponseEntity.ok(actividadService.activarActividad(proyectoId, numeroEdt));
  }

  @PostMapping("/{numeroEdt}/finalizar")
  public ResponseEntity<ActividadResponse> finalizarActividad(
      @PathVariable UUID proyectoId, @PathVariable String numeroEdt) {
    return ResponseEntity.ok(actividadService.finalizarActividad(proyectoId, numeroEdt));
  }

  @PutMapping("/{numeroEdt}/dependencia")
  public ResponseEntity<ActividadResponse> configurarDependencia(
      @PathVariable UUID proyectoId,
      @PathVariable String numeroEdt,
      @Valid @RequestBody ConfigurarDependenciaRequest request) {
    return ResponseEntity.ok(
        actividadService.configurarDependencia(proyectoId, numeroEdt, request));
  }

  @DeleteMapping("/{numeroEdt}/dependencia")
  public ResponseEntity<ActividadResponse> quitarDependencia(
      @PathVariable UUID proyectoId, @PathVariable String numeroEdt) {
    return ResponseEntity.ok(actividadService.quitarDependencia(proyectoId, numeroEdt));
  }
}
