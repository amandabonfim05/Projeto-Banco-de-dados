package com.knoot.repository;

import com.knoot.entity.Connection;
import com.knoot.enums.ConnectionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConnectionRepository extends JpaRepository<Connection, UUID> {

    @Query("SELECT c FROM Connection c WHERE (c.sourceIdea.user.id = :userId OR c.targetIdea.user.id = :userId)")
    List<Connection> findAllByUserId(@Param("userId") UUID userId);

    @Query("SELECT c FROM Connection c WHERE (c.sourceIdea.user.id = :userId OR c.targetIdea.user.id = :userId)")
    List<Connection> findAllConnectionsByUserId(@Param("userId") UUID userId);

    @Query("SELECT c FROM Connection c WHERE (c.sourceIdea.id = :ideaId OR c.targetIdea.id = :ideaId) AND (c.sourceIdea.user.id = :userId OR c.targetIdea.user.id = :userId)")
    List<Connection> findByIdeaIdAndUserId(@Param("ideaId") UUID ideaId, @Param("userId") UUID userId);

    boolean existsBySourceIdeaIdAndTargetIdeaIdAndType(UUID sourceIdeaId, UUID targetIdeaId, ConnectionType type);

    @Query("SELECT c FROM Connection c WHERE c.id = :id AND (c.sourceIdea.user.id = :userId OR c.targetIdea.user.id = :userId)")
    Optional<Connection> findByIdAndUserId(@Param("id") UUID id, @Param("userId") UUID userId);

    void deleteBySourceIdeaIdOrTargetIdeaId(UUID sourceIdeaId, UUID targetIdeaId);
}
