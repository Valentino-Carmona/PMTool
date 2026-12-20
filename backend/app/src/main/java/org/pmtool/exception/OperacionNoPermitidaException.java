package org.pmtool.exception;

public class OperacionNoPermitidaException extends RuntimeException {
  private static final long serialVersionUID = 1L;

  public OperacionNoPermitidaException(String message) {
    super(message);
  }
}
