package com.knoot.controller;

import com.knoot.enums.TagCategory;
import com.knoot.service.TagService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/tags")
public class TagController {

    private final TagService tagService;

    public TagController(TagService tagService) {
        this.tagService = tagService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) TagCategory category) {
        return ResponseEntity.ok(tagService.listTags(category));
    }
}
