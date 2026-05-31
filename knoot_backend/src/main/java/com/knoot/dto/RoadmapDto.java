package com.knoot.dto;

import com.knoot.entity.Roadmap;
import com.knoot.entity.RoadmapStep;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public class RoadmapDto {

    public record StepRequest(
        @NotNull UUID ideaId,
        @NotNull @Min(1) Integer stepOrder,
        String note
    ) {}

    public record SaveRequest(
        @NotBlank String title,
        String description,
        @NotEmpty List<StepRequest> steps
    ) {}

    public record StepResponse(int stepOrder, String note, IdeaDto.IdeaSummary idea) {
        public static StepResponse from(RoadmapStep s) {
            return new StepResponse(s.getStepOrder(), s.getNote(), IdeaDto.IdeaSummary.from(s.getIdea()));
        }
    }

    public record RoadmapSummary(UUID id, String title, String description, int stepCount, OffsetDateTime createdAt) {
        public static RoadmapSummary from(Roadmap r) {
            return new RoadmapSummary(r.getId(), r.getTitle(), r.getDescription(), r.getSteps().size(), r.getCreatedAt());
        }
    }

    public record RoadmapResponse(UUID id, String title, String description, List<StepResponse> steps, OffsetDateTime createdAt) {
        public static RoadmapResponse from(Roadmap r) {
            return new RoadmapResponse(
                r.getId(), r.getTitle(), r.getDescription(),
                r.getSteps().stream().map(StepResponse::from).toList(),
                r.getCreatedAt()
            );
        }
    }

    public record RoadmapEntry(int step, IdeaDto.IdeaResponse idea) {}

    public record GeneratedRoadmap(IdeaDto.IdeaSummary start, int totalSteps, List<RoadmapEntry> roadmap) {}
}
