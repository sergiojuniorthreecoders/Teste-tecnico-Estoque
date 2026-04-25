package com.example.products.service.auth;

import com.example.products.dto.request.auth.LoginRequestDTO;
import com.example.products.dto.request.auth.RegisterRequestDTO;
import com.example.products.dto.response.auth.AuthResponseDTO;

public interface AuthService {

    AuthResponseDTO register(RegisterRequestDTO dto);

    AuthResponseDTO login(LoginRequestDTO dto);
}
