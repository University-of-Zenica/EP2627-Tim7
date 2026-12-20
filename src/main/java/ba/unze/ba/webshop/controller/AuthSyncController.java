package ba.unze.ba.webshop.controller;

import ba.unze.ba.webshop.model.UserSync;
import ba.unze.ba.webshop.repository.UserSyncRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthSyncController {

    private final UserSyncRepository userSyncRepository;

    public AuthSyncController(UserSyncRepository userSyncRepository) {
        this.userSyncRepository = userSyncRepository;
    }

    @PostMapping("/sync")
    public ResponseEntity<UserSync> syncUser(@AuthenticationPrincipal Jwt jwt) {
        String keycloakId = jwt.getSubject();
        String email = jwt.getClaimAsString("email");
        String fullName = jwt.getClaimAsString("name");

        if (email == null || email.isBlank()) {
            String username = jwt.getClaimAsString("preferred_username");
            email = (username != null ? username : keycloakId) + "@webshop.local";
        }
        if (fullName == null || fullName.isBlank()) {
            fullName = jwt.getClaimAsString("preferred_username");
        }

        final String finalEmail = email;
        final String finalName = fullName;

        UserSync user = userSyncRepository.findByKeycloakId(keycloakId)
                .orElseGet(() -> userSyncRepository.save(new UserSync(keycloakId, finalEmail, finalName)));

        return ResponseEntity.ok(user);
    }
}