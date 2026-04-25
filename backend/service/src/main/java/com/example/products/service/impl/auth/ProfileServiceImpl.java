package com.example.products.service.impl.auth;

import com.example.products.dto.request.auth.ChangePasswordDTO;
import com.example.products.dto.request.auth.UpdateProfileDTO;
import com.example.products.dto.response.auth.ProfileResponseDTO;
import com.example.products.entity.auth.User;
import com.example.products.exception.BusinessException;
import com.example.products.repository.auth.UserRepository;
import com.example.products.service.auth.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Service
@RequiredArgsConstructor
public class ProfileServiceImpl implements ProfileService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${upload.dir:./uploads}")
    private String uploadDir;

    private static final String UPLOAD_BASE_URL = "/uploads";

    @Override
    @Transactional(readOnly = true)
    public ProfileResponseDTO getProfile(String username) {
        return toDTO(getOrThrow(username));
    }

    @Override
    @Transactional
    public ProfileResponseDTO updateProfile(String username, UpdateProfileDTO dto) {
        User user = getOrThrow(username);
        user.setDisplayName(dto.getDisplayName());
        return toDTO(userRepository.save(user));
    }

    @Override
    @Transactional
    public void changePassword(String username, ChangePasswordDTO dto) {
        User user = getOrThrow(username);

        if (!passwordEncoder.matches(dto.getCurrentPassword(), user.getPassword())) {
            throw new BusinessException(
                    "Senha atual incorreta", "WRONG_PASSWORD", "currentPassword", HttpStatus.BAD_REQUEST);
        }

        user.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        userRepository.save(user);
    }

    @Override
    @Transactional
    public ProfileResponseDTO updateAvatar(String username, MultipartFile file) {
        if (file.isEmpty()) {
            throw new BusinessException("Arquivo vazio", "EMPTY_FILE", HttpStatus.BAD_REQUEST);
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BusinessException("Apenas arquivos de imagem são permitidos", "INVALID_FILE_TYPE", HttpStatus.BAD_REQUEST);
        }

        User user = getOrThrow(username);

        try {
            Path avatarsDir = Paths.get(uploadDir, "avatars");
            Files.createDirectories(avatarsDir);

            String extension = resolveExtension(file);
            String filename = user.getId() + extension;
            Files.write(avatarsDir.resolve(filename), file.getBytes());

            user.setAvatarPath("avatars/" + filename);
            return toDTO(userRepository.save(user));

        } catch (IOException e) {
            throw new BusinessException("Falha ao salvar o avatar", "UPLOAD_FAILED", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    private User getOrThrow(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new BusinessException("Usuário não encontrado", "NOT_FOUND", HttpStatus.NOT_FOUND));
    }

    private String resolveExtension(MultipartFile file) {
        String original = file.getOriginalFilename();
        if (original != null && original.contains(".")) {
            return original.substring(original.lastIndexOf('.'));
        }
        return ".jpg";
    }

    private ProfileResponseDTO toDTO(User user) {
        String avatarUrl = user.getAvatarPath() != null
                ? UPLOAD_BASE_URL + "/" + user.getAvatarPath()
                : null;
        return ProfileResponseDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .displayName(user.getDisplayName())
                .role(user.getRole().name())
                .avatarUrl(avatarUrl)
                .createdAt(user.getCreatedAt())
                .build();
    }
}
