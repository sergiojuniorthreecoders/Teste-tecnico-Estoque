package com.example.products.service.auth;

import com.example.products.dto.request.auth.UpdateRoleDTO;
import com.example.products.dto.response.auth.UserResponseDTO;

import java.util.List;

public interface UserService {

    List<UserResponseDTO> findAll();

    UserResponseDTO findById(Long id);

    UserResponseDTO updateRole(Long id, UpdateRoleDTO dto);

    void delete(Long id);
}
