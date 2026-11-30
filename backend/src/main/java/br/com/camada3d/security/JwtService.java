package br.com.camada3d.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final SecretKey key;
    private final long expirationHours;

    public JwtService(
        @Value("${app.jwt.secret:}") String secret,
        @Value("${app.jwt.expiration-hours:8}") long expirationHours
    ) {
        // No ambiente local a chave é temporária. Em produção, use JWT_SECRET.
        this.key = secret.isBlank()
            ? Jwts.SIG.HS256.key().build()
            : Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationHours = expirationHours;
    }

    public Instant expiration() {
        return Instant.now().plus(expirationHours, ChronoUnit.HOURS);
    }

    public String createToken(Long userId, Instant expiresAt) {
        return Jwts.builder()
            .issuer("camada3d")
            .subject(userId.toString())
            .issuedAt(new Date())
            .expiration(Date.from(expiresAt))
            .signWith(key, Jwts.SIG.HS256)
            .compact();
    }

    public Long getUserId(String token) {
        String subject = Jwts.parser()
            .verifyWith(key)
            .requireIssuer("camada3d")
            .build()
            .parseSignedClaims(token)
            .getPayload()
            .getSubject();
        return Long.valueOf(subject);
    }
}
