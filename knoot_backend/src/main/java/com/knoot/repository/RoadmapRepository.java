package com.knoot.repository;

import com.knoot.entity.Roadmap;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RoadmapRepository extends JpaRepository<Roadmap, UUID> {

    @Query("SELECT r FROM Roadmap r WHERE r.user.id = :userId ORDER BY r.createdAt DESC")
    List<Roadmap> findAllByUserId(@Param("userId") UUID userId);

    @Query("SELECT r FROM Roadmap r LEFT JOIN FETCH r.steps s LEFT JOIN FETCH s.idea WHERE r.id = :id AND r.user.id = :userId")
    Optional<Roadmap> findByIdAndUserId(@Param("id") UUID id, @Param("userId") UUID userId);
}
