package com.example.products.dto.request.auth;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileDTO {

    @Size(max = 100, message = "Display name must be at most 100 characters")
    private String displayName;
}
