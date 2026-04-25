package com.example.products.service.impl.auth;

import com.example.products.dto.request.auth.LoginRequestDTO;
import com.example.products.dto.request.auth.RegisterRequestDTO;
import com.example.products.dto.response.auth.AuthResponseDTO;
import com.example.products.entity.auth.Role;
import com.example.products.entity.auth.User;
import com.example.products.exception.BusinessException;
import com.example.products.repository.auth.UserRepository;
import com.example.products.service.auth.AuthService;
import com.example.products.service.auth.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Override
    @Transactional
    public AuthResponseDTO register(RegisterRequestDTO dto) {
        if (userRepository.existsByUsername(dto.getUsername())) {
            throw new BusinessException(
                    "Nome de usuário já está em uso", "USERNAME_TAKEN", "username", HttpStatus.CONFLICT);
        }

        User user = User.builder()
                .username(dto.getUsername())
                .password(passwordEncoder.encode(dto.getPassword()))
                .role(Role.USER)
                .build();

        userRepository.save(user);

        String token = jwtService.generateToken(user.getUsername());
        return AuthResponseDTO.builder()
                .token(token)
                .username(user.getUsername())
                .role(user.getRole().name())
                .expiresIn(jwtService.getExpirationMs())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponseDTO login(LoginRequestDTO dto) {
        User user = userRepository.findByUsername(dto.getUsername())
                .orElseThrow(() -> new BusinessException(
                        "Usuário ou senha inválidos", "INVALID_CREDENTIALS", HttpStatus.UNAUTHORIZED));

        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new BusinessException(
                    "Usuário ou senha inválidos", "INVALID_CREDENTIALS", HttpStatus.UNAUTHORIZED);
        }

        String token = jwtService.generateToken(user.getUsername());
        return AuthResponseDTO.builder()
                .token(token)
                .username(user.getUsername())
                .role(user.getRole().name())
                .expiresIn(jwtService.getExpirationMs())
                .build();
    }
}
