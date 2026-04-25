package com.example.products.dto.response.auth;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ProfileResponseDTO {

    private Long id;
    private String username;
    private String displayName;
    private String role;
    private String avatarUrl;
    private LocalDateTime createdAt;
}
