package org.pmtool.exception;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(ProyectoNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleProyectoNotFound(
      ProyectoNotFoundException ex, WebRequest request) {
    return buildError(HttpStatus.NOT_FOUND, ex.getMessage(), request, null);
  }

  @ExceptionHandler(ActividadNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleActividadNotFound(
      ActividadNotFoundException ex, WebRequest request) {
    return buildError(HttpStatus.NOT_FOUND, ex.getMessage(), request, null);
  }

  @ExceptionHandler(RecursoDuplicadoException.class)
  public ResponseEntity<ErrorResponse> handleRecursoDuplicado(
      RecursoDuplicadoException ex, WebRequest request) {
    return buildError(HttpStatus.CONFLICT, ex.getMessage(), request, null);
  }

  @ExceptionHandler(OperacionNoPermitidaException.class)
  public ResponseEntity<ErrorResponse> handleOperacionNoPermitida(
      OperacionNoPermitidaException ex, WebRequest request) {
    return buildError(HttpStatus.CONFLICT, ex.getMessage(), request, null);
  }

  @ExceptionHandler(IllegalStateException.class)
  public ResponseEntity<ErrorResponse> handleIllegalState(
      IllegalStateException ex, WebRequest request) {
    return buildError(HttpStatus.CONFLICT, ex.getMessage(), request, null);
  }

  @ExceptionHandler(IllegalArgumentException.class)
  public ResponseEntity<ErrorResponse> handleIllegalArgument(
      IllegalArgumentException ex, WebRequest request) {
    return buildError(HttpStatus.BAD_REQUEST, ex.getMessage(), request, null);
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ErrorResponse> handleValidation(
      MethodArgumentNotValidException ex, WebRequest request) {
    Map<String, String> fieldErrors = new LinkedHashMap<>();
    for (FieldError error : ex.getBindingResult().getFieldErrors()) {
      fieldErrors.put(error.getField(), error.getDefaultMessage());
    }
    return buildError(
        HttpStatus.BAD_REQUEST, "Errores de validación en la solicitud", request, fieldErrors);
  }

  @ExceptionHandler(MethodArgumentTypeMismatchException.class)
  public ResponseEntity<ErrorResponse> handleTypeMismatch(
      MethodArgumentTypeMismatchException ex, WebRequest request) {
    return buildError(HttpStatus.BAD_REQUEST, "Parámetro inválido: " + ex.getName(), request, null);
  }

  @ExceptionHandler(HttpMessageNotReadableException.class)
  public ResponseEntity<ErrorResponse> handleUnreadableMessage(
      HttpMessageNotReadableException ex, WebRequest request) {
    return buildError(
        HttpStatus.BAD_REQUEST,
        "El cuerpo de la solicitud es inválido o tiene formato incorrecto",
        request,
        null);
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ErrorResponse> handleUnexpected(Exception ex, WebRequest request) {
    return buildError(
        HttpStatus.INTERNAL_SERVER_ERROR, "Ocurrió un error interno inesperado", request, null);
  }

  private ResponseEntity<ErrorResponse> buildError(
      HttpStatus status, String message, WebRequest request, Map<String, String> validationErrors) {
    String path = request.getDescription(false).replace("uri=", "");
    ErrorResponse body =
        new ErrorResponse(
            LocalDateTime.now(),
            status.value(),
            status.getReasonPhrase(),
            message,
            path,
            validationErrors);
    return ResponseEntity.status(status).body(body);
  }
}
