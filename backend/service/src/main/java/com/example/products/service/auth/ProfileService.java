package com.example.products.service.auth;

import com.example.products.dto.request.auth.ChangePasswordDTO;
import com.example.products.dto.request.auth.UpdateProfileDTO;
import com.example.products.dto.response.auth.ProfileResponseDTO;
import org.springframework.web.multipart.MultipartFile;

public interface ProfileService {

    ProfileResponseDTO getProfile(String username);

    ProfileResponseDTO updateProfile(String username, UpdateProfileDTO dto);

    void changePassword(String username, ChangePasswordDTO dto);

    ProfileResponseDTO updateAvatar(String username, MultipartFile file);
}
