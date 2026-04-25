package com.example.products.service.impl.auth;

import com.example.products.dto.request.auth.UpdateRoleDTO;
import com.example.products.dto.response.auth.UserResponseDTO;
import com.example.products.entity.auth.Role;
import com.example.products.entity.auth.User;
import com.example.products.exception.BusinessException;
import com.example.products.exception.ResourceNotFoundException;
import com.example.products.repository.auth.UserRepository;
import com.example.products.service.auth.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public List<UserResponseDTO> findAll() {
        return userRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponseDTO findById(UUID id) {
        return toDTO(getOrThrow(id));
    }

    @Override
    @Transactional
    public UserResponseDTO updateRole(UUID id, UpdateRoleDTO dto) {
        User user = getOrThrow(id);

        if (user.getRole() == Role.ADMIN && dto.getRole().equals(Role.USER.name())) {
            long adminCount = userRepository.countByRole(Role.ADMIN);
            if (adminCount <= 1) {
                throw new BusinessException(
                        "Não é possível remover o último administrador", "LAST_ADMIN", HttpStatus.CONFLICT);
            }
        }

        user.setRole(Role.valueOf(dto.getRole()));
        return toDTO(userRepository.save(user));
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        User user = getOrThrow(id);

        if (user.getRole() == Role.ADMIN) {
            long adminCount = userRepository.countByRole(Role.ADMIN);
            if (adminCount <= 1) {
                throw new BusinessException(
                        "Não é possível excluir o último administrador", "LAST_ADMIN", HttpStatus.CONFLICT);
            }
        }

        user.setDeletedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    private User getOrThrow(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário", id));
    }

    private UserResponseDTO toDTO(User user) {
        return UserResponseDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
