package com.example.products.dto.request.auth;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateRoleDTO {

    @NotNull(message = "Role is required")
    private String role;
}
