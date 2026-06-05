package com.knoot.service;

import com.knoot.dto.IdeaDto;
import com.knoot.entity.Idea;
import com.knoot.entity.Tag;
import com.knoot.entity.User;
import com.knoot.enums.IdeaType;
import com.knoot.exception.ResourceNotFoundException;
import com.knoot.repository.ConnectionRepository;
import com.knoot.repository.IdeaRepository;
import com.knoot.repository.TagRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class IdeaService {

    private final IdeaRepository ideaRepository;
    private final TagRepository tagRepository;
    private final ConnectionRepository connectionRepository;

    public IdeaService(IdeaRepository ideaRepository, TagRepository tagRepository, ConnectionRepository connectionRepository) {
        this.ideaRepository = ideaRepository;
        this.tagRepository = tagRepository;
        this.connectionRepository = connectionRepository;
    }

    public IdeaDto.PagedResponse list(User user, String search, IdeaType type, UUID tagId, int page, int limit) {
        var pageable = PageRequest.of(page - 1, limit, Sort.by("updatedAt").descending());
        Page<Idea> result = ideaRepository.search(user.getId(), search, type, tagId, pageable);
        List<IdeaDto.IdeaResponse> ideas = result.getContent().stream().map(IdeaDto.IdeaResponse::from).toList();
        return new IdeaDto.PagedResponse(ideas, result.getTotalElements(), page, limit, result.getTotalPages());
    }

    public IdeaDto.IdeaResponse getById(User user, UUID id) {
        return IdeaDto.IdeaResponse.from(findOrThrow(user, id));
    }

    @Transactional
    public IdeaDto.IdeaResponse create(User user, IdeaDto.CreateRequest req) {
        Idea idea = new Idea();
        idea.setUser(user);
        idea.setTitle(req.title());
        idea.setContent(req.content());
        idea.setType(req.type() != null ? req.type() : IdeaType.conceito);
        idea.setSourceUrl(req.sourceUrl());
        idea.setTags(resolveTags(req.tagIds()));
        return IdeaDto.IdeaResponse.from(ideaRepository.save(idea));
    }

    @Transactional
    public IdeaDto.IdeaResponse update(User user, UUID id, IdeaDto.UpdateRequest req) {
        Idea idea = findOrThrow(user, id);
        if (req.title()     != null) idea.setTitle(req.title());
        if (req.content()   != null) idea.setContent(req.content());
        if (req.type()      != null) idea.setType(req.type());
        if (req.sourceUrl() != null) idea.setSourceUrl(req.sourceUrl());
        if (req.tagIds()    != null) idea.setTags(resolveTags(req.tagIds()));
        return IdeaDto.IdeaResponse.from(ideaRepository.save(idea));
    }

    @Transactional
    public void delete(User user, UUID id) {
        Idea idea = findOrThrow(user, id);
        connectionRepository.deleteBySourceIdeaIdOrTargetIdeaId(id, id);
        ideaRepository.delete(idea);
    }

    private Idea findOrThrow(User user, UUID id) {
        return ideaRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Ideia não encontrada."));
    }

    private Set<Tag> resolveTags(List<UUID> tagIds) {
        if (tagIds == null || tagIds.isEmpty()) return new HashSet<>();
        return new HashSet<>(tagRepository.findAllById(tagIds));
    }
}
