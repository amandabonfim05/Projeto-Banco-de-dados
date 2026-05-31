package com.knoot.service;

import com.knoot.entity.Tag;
import com.knoot.enums.TagCategory;
import com.knoot.repository.TagRepository;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class TagService {

    private final TagRepository tagRepository;

    public TagService(TagRepository tagRepository) {
        this.tagRepository = tagRepository;
    }

    public Map<String, Object> listTags(TagCategory category) {
        List<Tag> tags = category != null
            ? tagRepository.findByCategoryOrderByNameAsc(category)
            : tagRepository.findAllByOrderByCategoryAscNameAsc();

        Map<String, List<Tag>> grouped = new HashMap<>();
        for (Tag tag : tags) {
            grouped.computeIfAbsent(tag.getCategory().name(), k -> new java.util.ArrayList<>()).add(tag);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("tags", tags);
        result.put("grouped", grouped);
        return result;
    }
}
