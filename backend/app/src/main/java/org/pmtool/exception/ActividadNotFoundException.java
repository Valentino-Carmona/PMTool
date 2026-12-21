package org.pmtool.exception;

public class ActividadNotFoundException extends RuntimeException {
  private static final long serialVersionUID = 1L;

  public ActividadNotFoundException(String message) {
    super(message);
  }
}
