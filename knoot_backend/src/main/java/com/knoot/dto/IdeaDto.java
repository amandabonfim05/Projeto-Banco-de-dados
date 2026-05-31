package com.knoot.dto;

import com.knoot.entity.Idea;
import com.knoot.entity.Tag;
import com.knoot.enums.IdeaType;
import jakarta.validation.constraints.NotBlank;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public class IdeaDto {

    public record CreateRequest(
        @NotBlank String title,
        @NotBlank String content,
        IdeaType type,
        String sourceUrl,
        List<UUID> tagIds
    ) {}

    public record UpdateRequest(
        String title,
        String content,
        IdeaType type,
        String sourceUrl,
        List<UUID> tagIds
    ) {}

    public record TagSummary(UUID id, String name, String category, String difficulty) {
        public static TagSummary from(Tag t) {
            return new TagSummary(
                t.getId(), t.getName(),
                t.getCategory().name(),
                t.getDifficulty() != null ? t.getDifficulty().name() : null
            );
        }
    }

    public record IdeaSummary(UUID id, String title, IdeaType type) {
        public static IdeaSummary from(Idea i) {
            return new IdeaSummary(i.getId(), i.getTitle(), i.getType());
        }
    }

    public record IdeaResponse(
        UUID id, String title, String content, IdeaType type,
        String sourceUrl, List<TagSummary> tags,
        OffsetDateTime createdAt, OffsetDateTime updatedAt
    ) {
        public static IdeaResponse from(Idea i) {
            List<TagSummary> tags = i.getTags().stream().map(TagSummary::from).toList();
            return new IdeaResponse(
                i.getId(), i.getTitle(), i.getContent(), i.getType(),
                i.getSourceUrl(), tags, i.getCreatedAt(), i.getUpdatedAt()
            );
        }
    }

    public record PagedResponse(List<IdeaResponse> ideas, long total, int page, int limit, int pages) {}
}
