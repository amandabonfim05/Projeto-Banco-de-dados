package com.knoot.repository;

import com.knoot.entity.Tag;
import com.knoot.enums.TagCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TagRepository extends JpaRepository<Tag, UUID> {
    List<Tag> findAllByOrderByCategoryAscNameAsc();
    List<Tag> findByCategoryOrderByNameAsc(TagCategory category);
}
