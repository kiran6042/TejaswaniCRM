package com.kirancrm.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaFallbackController {
    @GetMapping("/{*path}")
    public String forwardFrontendRoutes(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String path = request.getRequestURI();
        if (isBackendOrAssetPath(path)) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND);
            return null;
        }
        return "forward:/index.html";
    }

    private boolean isBackendOrAssetPath(String path) {
        return path.equals("/api")
                || path.startsWith("/api/")
                || path.equals("/v3/api-docs")
                || path.startsWith("/v3/api-docs/")
                || path.equals("/swagger-ui.html")
                || path.startsWith("/swagger-ui/")
                || path.equals("/actuator")
                || path.startsWith("/actuator/")
                || hasFileExtension(path);
    }

    private boolean hasFileExtension(String path) {
        int slashIndex = path.lastIndexOf('/');
        String lastSegment = slashIndex >= 0 ? path.substring(slashIndex + 1) : path;
        return lastSegment.contains(".");
    }
}
