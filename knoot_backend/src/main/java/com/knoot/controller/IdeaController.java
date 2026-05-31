package com.knoot.controller;

import com.knoot.dto.ConnectionDto;
import com.knoot.dto.IdeaDto;
import com.knoot.entity.User;
import com.knoot.enums.IdeaType;
import com.knoot.service.ConnectionService;
import com.knoot.service.IdeaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/ideas")
public class IdeaController {

    private final IdeaService ideaService;
    private final ConnectionService connectionService;

    public IdeaController(IdeaService ideaService, ConnectionService connectionService) {
        this.ideaService = ideaService;
        this.connectionService = connectionService;
    }

    @GetMapping
    public ResponseEntity<IdeaDto.PagedResponse> list(
        @AuthenticationPrincipal User user,
        @RequestParam(required = false) String search,
        @RequestParam(required = false) IdeaType type,
        @RequestParam(required = false) UUID tag,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "20") int limit
    ) {
        return ResponseEntity.ok(ideaService.list(user, search, type, tag, page, limit));
    }

    @GetMapping("/{id}")
    public ResponseEntity<IdeaDto.IdeaResponse> get(@AuthenticationPrincipal User user, @PathVariable UUID id) {
        return ResponseEntity.ok(ideaService.getById(user, id));
    }

    @GetMapping("/{id}/connections")
    public ResponseEntity<List<ConnectionDto.ConnectionResponse>> getConnections(
        @AuthenticationPrincipal User user, @PathVariable UUID id
    ) {
        return ResponseEntity.ok(connectionService.listByIdea(user, id));
    }

    @PostMapping
    public ResponseEntity<IdeaDto.IdeaResponse> create(
        @AuthenticationPrincipal User user,
        @Valid @RequestBody IdeaDto.CreateRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ideaService.create(user, req));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<IdeaDto.IdeaResponse> update(
        @AuthenticationPrincipal User user,
        @PathVariable UUID id,
        @RequestBody IdeaDto.UpdateRequest req
    ) {
        return ResponseEntity.ok(ideaService.update(user, id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal User user, @PathVariable UUID id) {
        ideaService.delete(user, id);
        return ResponseEntity.noContent().build();
    }
}
