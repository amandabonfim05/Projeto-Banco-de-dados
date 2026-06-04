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

    @Query(value = """
        SELECT DISTINCT i.* FROM ideas i
        LEFT JOIN idea_tags it ON i.id = it.idea_id
        LEFT JOIN tags t ON it.tag_id = t.id
        WHERE i.user_id = :userId
          AND (:search IS NULL OR
               LOWER(i.title::text) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(i.content::text) LIKE LOWER(CONCAT('%', :search, '%')) OR
               EXISTS (SELECT 1 FROM tags tt WHERE LOWER(tt.name::text) LIKE LOWER(CONCAT('%', :search, '%')) AND tt.id IN (SELECT tag_id FROM idea_tags WHERE idea_id = i.id)))
          AND (:type IS NULL OR i.type = :type::text)
          AND (:tagId IS NULL OR EXISTS (SELECT 1 FROM idea_tags WHERE idea_id = i.id AND tag_id = :tagId))
        """, nativeQuery = true)
    Page<Idea> search(
        @Param("userId") UUID userId,
        @Param("search") String search,
        @Param("type") String type,
        @Param("tagId") UUID tagId,
        Pageable pageable
    );

    @Query("SELECT i FROM Idea i LEFT JOIN FETCH i.tags WHERE i.id = :id AND i.user.id = :userId")
    Optional<Idea> findByIdAndUserId(@Param("id") UUID id, @Param("userId") UUID userId);

    @Query("SELECT i FROM Idea i LEFT JOIN FETCH i.tags WHERE i.user.id = :userId")
    List<Idea> findAllByUserId(@Param("userId") UUID userId);
}
