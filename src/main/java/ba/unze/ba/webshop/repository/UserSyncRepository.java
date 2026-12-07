package ba.unze.ba.webshop.repository;

import ba.unze.ba.webshop.model.UserSync;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserSyncRepository extends JpaRepository<UserSync, Long> {
    Optional<UserSync> findByKeycloakId(String keycloakId);
}