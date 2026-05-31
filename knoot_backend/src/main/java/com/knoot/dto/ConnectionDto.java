package com.knoot.dto;

import com.knoot.entity.Connection;
import com.knoot.enums.ConnectionType;
import jakarta.validation.constraints.NotNull;
import java.time.OffsetDateTime;
import java.util.UUID;

public class ConnectionDto {

    public record CreateRequest(
        @NotNull UUID sourceIdeaId,
        @NotNull UUID targetIdeaId,
        @NotNull ConnectionType type,
        String description
    ) {}

    public record UpdateRequest(ConnectionType type, String description) {}

    public record IdeaRef(UUID id, String title, String type) {}

    public record ConnectionResponse(
        UUID id, ConnectionType type, String description,
        IdeaRef source, IdeaRef target, OffsetDateTime createdAt
    ) {
        public static ConnectionResponse from(Connection c) {
            IdeaRef src = new IdeaRef(c.getSourceIdea().getId(), c.getSourceIdea().getTitle(), c.getSourceIdea().getType().name());
            IdeaRef tgt = new IdeaRef(c.getTargetIdea().getId(), c.getTargetIdea().getTitle(), c.getTargetIdea().getType().name());
            return new ConnectionResponse(c.getId(), c.getType(), c.getDescription(), src, tgt, c.getCreatedAt());
        }
    }
}
