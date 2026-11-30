package com.devai.secretshield.api;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/** Applies a small per-IP limit to the CPU-bound Secret Shield scan route. */
@Component
public class SecretScanRateLimitInterceptor implements HandlerInterceptor {
    private final SecretScanRateLimiter limiter;

    public SecretScanRateLimitInterceptor(SecretScanRateLimiter limiter) {
        this.limiter = limiter;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws Exception {
        if (!"POST".equalsIgnoreCase(request.getMethod())
                || !"/api/tools/secrets".equals(request.getRequestURI())) {
            return true;
        }

        if (limiter.tryAcquire(request.getRemoteAddr(), System.currentTimeMillis())) {
            return true;
        }

        response.setStatus(429);
        response.setHeader("Retry-After", "60");
        response.setContentType("application/json");
        response.getWriter().write("{\"error\":\"Rate limit exceeded. Try again in one minute.\"}");
        return false;
    }
}
