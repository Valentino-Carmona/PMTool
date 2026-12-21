package org.pmtool.dto.request;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record PlanificarProyectoRequest(
    @NotNull(message = "La fecha de inicio es obligatoria") LocalDate fechaInicio) {}
