package com.knoot.repository;

import com.knoot.entity.Idea;
import com.knoot.enums.IdeaType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface IdeaRepository extends JpaRepository<Idea, UUID> {

    @Query("""
        SELECT DISTINCT i FROM Idea i
        LEFT JOIN FETCH i.tags t
        WHERE i.user.id = :userId
          AND (:search IS NULL OR
               LOWER(i.title) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(i.content) LIKE LOWER(CONCAT('%', :search, '%')) OR
               EXISTS (SELECT 1 FROM i.tags tt WHERE LOWER(tt.name) LIKE LOWER(CONCAT('%', :search, '%'))))
          AND (:type IS NULL OR i.type = :type)
          AND (:tagId IS NULL OR EXISTS (SELECT 1 FROM i.tags tg WHERE tg.id = :tagId))
        """)
    Page<Idea> search(
        @Param("userId") UUID userId,
        @Param("search") String search,
        @Param("type") IdeaType type,
        @Param("tagId") UUID tagId,
        Pageable pageable
    );

    @Query("SELECT i FROM Idea i LEFT JOIN FETCH i.tags WHERE i.id = :id AND i.user.id = :userId")
    Optional<Idea> findByIdAndUserId(@Param("id") UUID id, @Param("userId") UUID userId);

    @Query("SELECT i FROM Idea i LEFT JOIN FETCH i.tags WHERE i.user.id = :userId")
    List<Idea> findAllByUserId(@Param("userId") UUID userId);
}
