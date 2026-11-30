package com.devai.secretshield.engine;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertEquals;

class SecretScannerEvaluationTest {
    private final SecretScanner scanner = new SecretScanner();

    static Stream<org.junit.jupiter.params.provider.Arguments> representativeInputs() {
        return Stream.of(
            org.junit.jupiter.params.provider.Arguments.of("GitHub token", "token=ghp_abcdefghijklmnopqrstuvwxyz1234567890", true),
            org.junit.jupiter.params.provider.Arguments.of("AWS access key", "aws_access_key_id=AKIAIOSFODNN7EXAMPLE", true),
            org.junit.jupiter.params.provider.Arguments.of("Google API key", "apiKey=AIzaSyA1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q", true),
            org.junit.jupiter.params.provider.Arguments.of("JWT", "Authorization: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U", true),
            org.junit.jupiter.params.provider.Arguments.of("Private key marker", "-----BEGIN PRIVATE KEY-----\nFAKEKEYMATERIAL\n-----END PRIVATE KEY-----", true),
            org.junit.jupiter.params.provider.Arguments.of("Database URL", "postgres://app:Sup3rSecret!@db:5432/app", true),
            org.junit.jupiter.params.provider.Arguments.of("Password assignment", "password=\"SuperSecurePass123!\"", true),
            org.junit.jupiter.params.provider.Arguments.of("Bearer credential", "Authorization: Bearer AbCdEf0123456789AbCdEf0123456789", true),
            org.junit.jupiter.params.provider.Arguments.of("Named placeholder", "api_key=YOUR_API_KEY_HERE", false),
            org.junit.jupiter.params.provider.Arguments.of("Environment reference", "password=${DB_PASSWORD}", false),
            org.junit.jupiter.params.provider.Arguments.of("Runtime environment lookup", "const token = process.env.API_TOKEN;", false),
            org.junit.jupiter.params.provider.Arguments.of("Numeric token count", "max_tokens: 1000", false),
            org.junit.jupiter.params.provider.Arguments.of("Getter expression", "String password = user.getPassword();", false),
            org.junit.jupiter.params.provider.Arguments.of("Secret name only", "secretName: my-secret", false),
            org.junit.jupiter.params.provider.Arguments.of("Secret file reference", "MYSQL_PASSWORD_FILE=/run/secrets/mysql_pw", false)
        );
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("representativeInputs")
    void classifiesRepresentativeInputs(String label, String input, boolean expectedFinding) {
        boolean detected = scanner.scan(input).totalFindings() > 0;
        assertEquals(expectedFinding, detected, label);
    }
}
