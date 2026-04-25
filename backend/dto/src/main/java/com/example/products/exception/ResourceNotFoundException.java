package com.example.products.exception;

import org.springframework.http.HttpStatus;

import java.util.UUID;

public class ResourceNotFoundException extends BusinessException {

    public ResourceNotFoundException(String resource, UUID id) {
        super(resource + " não encontrado com id: " + id, "NOT_FOUND", HttpStatus.NOT_FOUND);
    }
}
