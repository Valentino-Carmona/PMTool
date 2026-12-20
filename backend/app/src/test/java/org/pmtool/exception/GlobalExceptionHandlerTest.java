package org.pmtool.exception;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.core.MethodParameter;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

class GlobalExceptionHandlerTest {

  private GlobalExceptionHandler handler;
  private WebRequest request;

  @BeforeEach
  void setUp() {
    handler = new GlobalExceptionHandler();
    request = mock(WebRequest.class);
    when(request.getDescription(false)).thenReturn("uri=/api/v1/proyectos");
  }

  @Test
  void manejaExcepcionesDeNegocioYNotFound() {
    assertEquals(
        HttpStatus.NOT_FOUND,
        handler
            .handleProyectoNotFound(new ProyectoNotFoundException("no existe"), request)
            .getStatusCode());
    assertEquals(
        HttpStatus.NOT_FOUND,
        handler
            .handleActividadNotFound(new ActividadNotFoundException("no existe"), request)
            .getStatusCode());
    assertEquals(
        HttpStatus.CONFLICT,
        handler
            .handleRecursoDuplicado(new RecursoDuplicadoException("duplicado"), request)
            .getStatusCode());
    assertEquals(
        HttpStatus.CONFLICT,
        handler
            .handleOperacionNoPermitida(new OperacionNoPermitidaException("bloqueado"), request)
            .getStatusCode());
    assertEquals(
        HttpStatus.CONFLICT,
        handler
            .handleIllegalState(new IllegalStateException("estado inválido"), request)
            .getStatusCode());
    assertEquals(
        HttpStatus.BAD_REQUEST,
        handler
            .handleIllegalArgument(new IllegalArgumentException("dato inválido"), request)
            .getStatusCode());
  }

  @Test
  void manejaValidacionTipoFormatoYErrorInterno() {
    BeanPropertyBindingResult bindingResult = new BeanPropertyBindingResult(new Object(), "req");
    bindingResult.addError(new FieldError("req", "nombre", "obligatorio"));
    MethodArgumentNotValidException validEx =
        new MethodArgumentNotValidException(mock(MethodParameter.class), bindingResult);

    ResponseEntity<ErrorResponse> validResp = handler.handleValidation(validEx, request);
    assertEquals(HttpStatus.BAD_REQUEST, validResp.getStatusCode());
    assertNotNull(validResp.getBody());
    assertEquals("obligatorio", validResp.getBody().validationErrors().get("nombre"));

    MethodArgumentTypeMismatchException mismatchEx =
        new MethodArgumentTypeMismatchException("abc", Integer.class, "id", null, null);
    assertEquals(
        HttpStatus.BAD_REQUEST, handler.handleTypeMismatch(mismatchEx, request).getStatusCode());

    HttpMessageNotReadableException unreadableEx = mock(HttpMessageNotReadableException.class);
    assertEquals(
        HttpStatus.BAD_REQUEST,
        handler.handleUnreadableMessage(unreadableEx, request).getStatusCode());

    assertEquals(
        HttpStatus.INTERNAL_SERVER_ERROR,
        handler.handleUnexpected(new RuntimeException("boom"), request).getStatusCode());
  }
}
