package com.example.products.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class BusinessException extends RuntimeException {

    private final String code;
    private final String field;
    private final HttpStatus status;

    public BusinessException(String message, String code, HttpStatus status) {
        super(message);
        this.code = code;
        this.field = null;
        this.status = status;
    }

    public BusinessException(String message, String code, String field, HttpStatus status) {
        super(message);
        this.code = code;
        this.field = field;
        this.status = status;
    }
}
