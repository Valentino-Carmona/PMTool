package org.pmtool.controller;

import org.pmtool.dto.response.PortafolioResumenResponse;
import org.pmtool.service.ProyectoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/portafolio")
public class PortafolioController {

  private final ProyectoService proyectoService;

  public PortafolioController(ProyectoService proyectoService) {
    this.proyectoService = proyectoService;
  }

  @GetMapping
  public ResponseEntity<PortafolioResumenResponse> obtenerPortafolio() {
    return ResponseEntity.ok(proyectoService.obtenerPortafolio());
  }
}
