package com.kirancrm.api;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import java.util.Map;

public record UpsertRecordsRequest(
        @NotEmpty List<Map<String, Object>> data,
        @JsonProperty("duplicate_check_fields")
        @JsonAlias("duplicateCheckFields")
        List<String> duplicateCheckFields
) {
}
