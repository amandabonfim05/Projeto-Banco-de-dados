package com.knoot.entity;

import com.knoot.enums.ConnectionType;
import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "connections")
public class Connection {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "source_idea_id", nullable = false)
    private Idea sourceIdea;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "target_idea_id", nullable = false)
    private Idea targetIdea;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ConnectionType type;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "created_at", updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    void prePersist() { createdAt = OffsetDateTime.now(); }

    public Connection() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public Idea getSourceIdea() { return sourceIdea; }
    public void setSourceIdea(Idea sourceIdea) { this.sourceIdea = sourceIdea; }

    public Idea getTargetIdea() { return targetIdea; }
    public void setTargetIdea(Idea targetIdea) { this.targetIdea = targetIdea; }

    public ConnectionType getType() { return type; }
    public void setType(ConnectionType type) { this.type = type; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
}
