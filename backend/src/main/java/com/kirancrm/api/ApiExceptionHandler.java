package com.kirancrm.api;

import com.kirancrm.common.ApiErrorEnvelope;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiErrorEnvelope> responseStatus(ResponseStatusException exception) {
        HttpStatus status = HttpStatus.valueOf(exception.getStatusCode().value());
        return ResponseEntity.status(status).body(ApiErrorEnvelope.of(
                codeFor(status),
                exception.getReason() == null ? status.getReasonPhrase() : exception.getReason(),
                Map.of("http_status", status.value())
        ));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorEnvelope> validation(MethodArgumentNotValidException exception) {
        Map<String, Object> details = new LinkedHashMap<>();
        exception.getBindingResult().getFieldErrors().forEach(error -> details.put(error.getField(), message(error)));
        return ResponseEntity.badRequest().body(ApiErrorEnvelope.of(
                "INVALID_DATA",
                "Request validation failed",
                details
        ));
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ApiErrorEnvelope> missingParameter(MissingServletRequestParameterException exception) {
        return ResponseEntity.badRequest().body(ApiErrorEnvelope.of(
                "MANDATORY_NOT_FOUND",
                "Required request parameter is missing",
                Map.of("api_name", exception.getParameterName())
        ));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiErrorEnvelope> illegalArgument(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(ApiErrorEnvelope.of(
                "INVALID_DATA",
                exception.getMessage() == null ? "Invalid request data" : exception.getMessage(),
                Map.of()
        ));
    }

    private String message(FieldError error) {
        return error.getDefaultMessage() == null ? "Invalid value" : error.getDefaultMessage();
    }

    private String codeFor(HttpStatus status) {
        return switch (status) {
            case BAD_REQUEST -> "INVALID_DATA";
            case UNAUTHORIZED -> "AUTHENTICATION_FAILURE";
            case FORBIDDEN -> "NO_PERMISSION";
            case NOT_FOUND -> "INVALID_URL_PATTERN";
            case CONFLICT -> "DUPLICATE_DATA";
            default -> "API_EXCEPTION";
        };
    }
}
