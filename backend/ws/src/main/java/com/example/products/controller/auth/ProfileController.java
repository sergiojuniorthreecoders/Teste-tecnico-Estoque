package com.example.products.controller.auth;

import com.example.products.dto.request.auth.ChangePasswordDTO;
import com.example.products.dto.request.auth.UpdateProfileDTO;
import com.example.products.dto.response.auth.ProfileResponseDTO;
import com.example.products.service.auth.ProfileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/users/me")
@RequiredArgsConstructor
@Tag(name = "Profile", description = "Authenticated user profile")
@SecurityRequirement(name = "Bearer Authentication")
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    @Operation(summary = "Get own profile")
    @ApiResponse(responseCode = "200", description = "Perfil retornado")
    public ResponseEntity<ProfileResponseDTO> getProfile(Authentication auth) {
        return ResponseEntity.ok(profileService.getProfile(auth.getName()));
    }

    @PutMapping
    @Operation(summary = "Update display name")
    @ApiResponse(responseCode = "200", description = "Perfil atualizado")
    @ApiResponse(responseCode = "400", description = "Dados inválidos")
    public ResponseEntity<ProfileResponseDTO> updateProfile(
            Authentication auth,
            @Valid @RequestBody UpdateProfileDTO dto) {
        return ResponseEntity.ok(profileService.updateProfile(auth.getName(), dto));
    }

    @PutMapping("/password")
    @Operation(summary = "Change password")
    @ApiResponse(responseCode = "204", description = "Senha alterada")
    @ApiResponse(responseCode = "400", description = "Senha atual incorreta ou dados inválidos")
    public ResponseEntity<Void> changePassword(
            Authentication auth,
            @Valid @RequestBody ChangePasswordDTO dto) {
        profileService.changePassword(auth.getName(), dto);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/avatar")
    @Operation(summary = "Upload profile picture")
    @ApiResponse(responseCode = "200", description = "Avatar atualizado")
    @ApiResponse(responseCode = "400", description = "Arquivo inválido ou muito grande")
    public ResponseEntity<ProfileResponseDTO> uploadAvatar(
            Authentication auth,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(profileService.updateAvatar(auth.getName(), file));
    }
}
