package com.devai.secretshield.api;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SecretScanRateLimiterTest {
    @Test
    void permitsThirtyRequestsInOneWindow() {
        SecretScanRateLimiter limiter = new SecretScanRateLimiter();
        for (int i = 0; i < 30; i++) {
            assertTrue(limiter.tryAcquire("127.0.0.1", 1_000L));
        }
    }

    @Test
    void rejectsThirtyFirstRequestInSameWindow() {
        SecretScanRateLimiter limiter = new SecretScanRateLimiter();
        for (int i = 0; i < 30; i++) limiter.tryAcquire("127.0.0.1", 1_000L);
        assertFalse(limiter.tryAcquire("127.0.0.1", 1_001L));
    }

    @Test
    void allowsRequestsAgainAfterWindowExpires() {
        SecretScanRateLimiter limiter = new SecretScanRateLimiter();
        for (int i = 0; i < 30; i++) limiter.tryAcquire("127.0.0.1", 1_000L);
        assertTrue(limiter.tryAcquire("127.0.0.1", 61_000L));
    }

    @Test
    void tracksClientsIndependently() {
        SecretScanRateLimiter limiter = new SecretScanRateLimiter();
        for (int i = 0; i < 30; i++) limiter.tryAcquire("client-a", 1_000L);
        assertFalse(limiter.tryAcquire("client-a", 1_001L));
        assertTrue(limiter.tryAcquire("client-b", 1_001L));
    }

    @Test
    void handlesClockMovingBackwardsByStartingANewWindow() {
        SecretScanRateLimiter limiter = new SecretScanRateLimiter();
        for (int i = 0; i < 30; i++) limiter.tryAcquire("127.0.0.1", 10_000L);
        assertTrue(limiter.tryAcquire("127.0.0.1", 9_000L));
    }
}
