package com.kirancrm.api;

public record AuthUserDto(Long id, String name, String email, String role, String status) {
}
