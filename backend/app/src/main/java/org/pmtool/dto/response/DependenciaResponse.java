package org.pmtool.dto.response;

public record DependenciaResponse(
    String tipo, String predecesoraNumeroEdt, String predecesoraNombre, int leadLag) {}
