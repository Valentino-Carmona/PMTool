package org.pmtool.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record CrearActividadRequest(
    @NotBlank(message = "El nombre de la actividad es obligatorio") String nombre,
    @NotNull(message = "La duración en días es obligatoria")
        @PositiveOrZero(message = "La duración debe ser mayor o igual a cero")
        Integer duracionDias) {}
