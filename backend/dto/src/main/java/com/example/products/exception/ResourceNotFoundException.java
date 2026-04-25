package com.example.products.exception;

import org.springframework.http.HttpStatus;

public class ResourceNotFoundException extends BusinessException {

    public ResourceNotFoundException(String resource, Long id) {
        super(resource + " not found with id: " + id, "NOT_FOUND", HttpStatus.NOT_FOUND);
    }
}
