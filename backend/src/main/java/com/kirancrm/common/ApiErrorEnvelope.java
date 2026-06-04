package com.kirancrm.common;

import java.util.List;
import java.util.Map;

public record ApiErrorEnvelope(List<ApiErrorResult> data) {
    public static ApiErrorEnvelope of(String code, String message, Map<String, Object> details) {
        return new ApiErrorEnvelope(List.of(new ApiErrorResult(code, "error", message, details)));
    }
}
