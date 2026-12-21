package org.pmtool.exception;

public class ProyectoNotFoundException extends RuntimeException {
  private static final long serialVersionUID = 1L;

  public ProyectoNotFoundException(String message) {
    super(message);
  }
}
