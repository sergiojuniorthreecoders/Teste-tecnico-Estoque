package com.example.products.service.auth;

import com.example.products.dto.request.auth.UpdateRoleDTO;
import com.example.products.dto.response.auth.UserResponseDTO;

import java.util.List;
import java.util.UUID;

public interface UserService {

    List<UserResponseDTO> findAll();

    UserResponseDTO findById(UUID id);

    UserResponseDTO updateRole(UUID id, UpdateRoleDTO dto);

    void delete(UUID id);
}
