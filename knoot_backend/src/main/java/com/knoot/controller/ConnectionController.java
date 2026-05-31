package com.knoot.controller;

import com.knoot.dto.ConnectionDto;
import com.knoot.entity.User;
import com.knoot.service.ConnectionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/connections")
public class ConnectionController {

    private final ConnectionService connectionService;

    public ConnectionController(ConnectionService connectionService) {
        this.connectionService = connectionService;
    }

    @GetMapping
    public ResponseEntity<List<ConnectionDto.ConnectionResponse>> list(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(connectionService.listAll(user));
    }

    @PostMapping
    public ResponseEntity<ConnectionDto.ConnectionResponse> create(
        @AuthenticationPrincipal User user,
        @Valid @RequestBody ConnectionDto.CreateRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(connectionService.create(user, req));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ConnectionDto.ConnectionResponse> update(
        @AuthenticationPrincipal User user,
        @PathVariable UUID id,
        @RequestBody ConnectionDto.UpdateRequest req
    ) {
        return ResponseEntity.ok(connectionService.update(user, id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal User user, @PathVariable UUID id) {
        connectionService.delete(user, id);
        return ResponseEntity.noContent().build();
    }
}
