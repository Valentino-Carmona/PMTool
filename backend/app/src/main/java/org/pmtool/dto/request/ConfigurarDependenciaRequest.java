package org.pmtool.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ConfigurarDependenciaRequest(
    @NotBlank(message = "El número EDT de la actividad predecesora es obligatorio")
        String predecesoraNumeroEdt,
    @NotNull(message = "El valor de lead/lag es obligatorio") Integer leadLag) {}
