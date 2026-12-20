package org.pmtool.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public record CrearProyectoRequest(
    @NotBlank(message = "El nombre del proyecto es obligatorio") String nombre,
    @NotNull(message = "Las horas estimadas son obligatorias")
        @Positive(message = "Las horas estimadas deben ser mayores a cero")
        Integer horasEstimadas,
    @NotNull(message = "El presupuesto es obligatorio")
        @PositiveOrZero(message = "El presupuesto no puede ser negativo")
        Double presupuesto) {}
