package com.devai.secretshield.api;

import org.springframework.stereotype.Component;

import java.util.concurrent.ConcurrentHashMap;

/**
 * Per-client fixed-window limiter for the Secret Shield scan endpoint.
 * This is intentionally in-memory and per application instance; it is not a
 * distributed rate limiter and resets when the process restarts.
 */
@Component
public class SecretScanRateLimiter {
    static final int MAX_REQUESTS = 30;
    static final long WINDOW_MILLIS = 60_000L;
    private static final int MAX_TRACKED_CLIENTS = 10_000;

    private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();

    public boolean tryAcquire(String clientKey, long nowMillis) {
        String key = (clientKey == null || clientKey.isBlank()) ? "unknown" : clientKey;

        Window window = windows.get(key);
        if (window == null) {
            if (windows.size() >= MAX_TRACKED_CLIENTS) {
                windows.entrySet().removeIf(entry ->
                    nowMillis - entry.getValue().startedAt >= WINDOW_MILLIS);
            }
            if (windows.size() >= MAX_TRACKED_CLIENTS) return false;
            Window fresh = new Window(nowMillis);
            Window raced = windows.putIfAbsent(key, fresh);
            window = raced == null ? fresh : raced;
        }

        synchronized (window) {
            if (nowMillis < window.startedAt || nowMillis - window.startedAt >= WINDOW_MILLIS) {
                window.startedAt = nowMillis;
                window.requests = 0;
            }
            if (window.requests >= MAX_REQUESTS) return false;
            window.requests++;
            return true;
        }
    }

    private static final class Window {
        private long startedAt;
        private int requests;

        private Window(long startedAt) {
            this.startedAt = startedAt;
        }
    }
}
