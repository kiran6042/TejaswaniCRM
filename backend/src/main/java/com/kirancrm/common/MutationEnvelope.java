package com.kirancrm.common;

import java.util.List;

public record MutationEnvelope(List<MutationResult> data) {
    public static MutationEnvelope success(String message, Long id) {
        return new MutationEnvelope(List.of(new MutationResult("SUCCESS", "success", message, new MutationDetails(id))));
    }

    public static MutationEnvelope failure(String message, Long id) {
        return new MutationEnvelope(List.of(new MutationResult("ERROR", "error", message, new MutationDetails(id))));
    }
}
