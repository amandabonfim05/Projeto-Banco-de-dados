package com.knoot.controller;

import com.knoot.dto.RoadmapDto;
import com.knoot.entity.User;
import com.knoot.service.RoadmapService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/roadmaps")
public class RoadmapController {

    private final RoadmapService roadmapService;

    public RoadmapController(RoadmapService roadmapService) {
        this.roadmapService = roadmapService;
    }

    @GetMapping("/generate")
    public ResponseEntity<RoadmapDto.GeneratedRoadmap> generate(
        @AuthenticationPrincipal User user,
        @RequestParam UUID startIdeaId,
        @RequestParam(defaultValue = "10") int maxDepth
    ) {
        return ResponseEntity.ok(roadmapService.generate(user, startIdeaId, maxDepth));
    }

    @GetMapping
    public ResponseEntity<List<RoadmapDto.RoadmapSummary>> list(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(roadmapService.listAll(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RoadmapDto.RoadmapResponse> get(@AuthenticationPrincipal User user, @PathVariable UUID id) {
        return ResponseEntity.ok(roadmapService.getById(user, id));
    }

    @PostMapping
    public ResponseEntity<RoadmapDto.RoadmapResponse> save(
        @AuthenticationPrincipal User user,
        @Valid @RequestBody RoadmapDto.SaveRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(roadmapService.save(user, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal User user, @PathVariable UUID id) {
        roadmapService.delete(user, id);
        return ResponseEntity.noContent().build();
    }
}
