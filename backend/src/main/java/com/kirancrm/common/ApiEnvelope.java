package com.kirancrm.common;

import java.util.List;

public record ApiEnvelope<T>(List<T> data, PageInfo info) {
    public static <T> ApiEnvelope<T> of(List<T> data, PageInfo info) {
        return new ApiEnvelope<>(data, info);
    }
}
