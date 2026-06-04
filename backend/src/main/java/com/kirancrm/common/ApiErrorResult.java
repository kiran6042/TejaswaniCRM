package com.kirancrm.common;

import java.util.Map;

public record ApiErrorResult(String code, String status, String message, Map<String, Object> details) {
}
