package com.kirancrm.api;

import com.kirancrm.domain.CrmUserDetails;
import com.kirancrm.repository.CrmUserDetailsRepository;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/crm/v1/auth")
public class AuthController {
    private final CrmUserDetailsRepository users;

    public AuthController(CrmUserDetailsRepository users) {
        this.users = users;
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest request) {
        CrmUserDetails user = users.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        if (!"Active".equals(user.getStatus()) || !user.getPasswordHash().equals(hash(request.password()))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        return Map.of("user", user(user));
    }

    @GetMapping("/me")
    public Map<String, Object> me(@RequestHeader(value = "X-CRM-USER", required = false) String email) {
        CrmUserDetails user = users.findByEmail(cleanEmail(email))
                .orElseGet(() -> users.findByEmail("admin@kirancrm.local").orElseThrow());
        return Map.of("user", user(user));
    }

    @GetMapping("/users")
    public List<AuthUserDto> users(@RequestHeader(value = "X-CRM-USER", required = false) String email) {
        requireAdmin(email);
        return users.findAll().stream().map(this::user).toList();
    }

    @PostMapping("/users")
    public AuthUserDto createUser(
            @RequestHeader(value = "X-CRM-USER", required = false) String email,
            @Valid @RequestBody SaveUserRequest request
    ) {
        requireAdmin(email);
        users.findByEmail(request.email().trim().toLowerCase()).ifPresent(existing -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User email already exists");
        });
        CrmUserDetails user = new CrmUserDetails(request.name().trim(), request.email().trim().toLowerCase(), request.role().trim());
        user.setStatus(request.status().trim());
        if (request.password() != null && !request.password().isBlank()) {
            user.setPasswordHash(hash(request.password()));
        }
        return user(users.save(user));
    }

    @PutMapping("/users/{userId}")
    public AuthUserDto updateUser(
            @RequestHeader(value = "X-CRM-USER", required = false) String email,
            @PathVariable Long userId,
            @Valid @RequestBody SaveUserRequest request
    ) {
        requireAdmin(email);
        CrmUserDetails user = users.findById(userId).orElseThrow();
        user.setName(request.name().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setRole(request.role().trim());
        user.setStatus(request.status().trim());
        if (request.password() != null && !request.password().isBlank()) {
            user.setPasswordHash(hash(request.password()));
        }
        return user(users.save(user));
    }

    private AuthUserDto user(CrmUserDetails user) {
        return new AuthUserDto(user.getId(), user.getName(), user.getEmail(), user.getRole(), user.getStatus());
    }

    private void requireAdmin(String email) {
        CrmUserDetails user = users.findByEmail(cleanEmail(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required"));
        if (!"Administrator".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator role required");
        }
    }

    private String cleanEmail(String email) {
        return email == null || email.isBlank() ? "admin@kirancrm.local" : email.trim().toLowerCase();
    }

    private String hash(String password) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(password.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException error) {
            throw new IllegalStateException("SHA-256 is unavailable", error);
        }
    }
}
