package com.kirancrm.common;

public record MutationResult(String code, String status, String message, MutationDetails details) {
}
