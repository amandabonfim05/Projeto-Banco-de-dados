package com.knoot.service;

import com.knoot.dto.IdeaDto;
import com.knoot.dto.RoadmapDto;
import com.knoot.entity.*;
import com.knoot.enums.ConnectionType;
import com.knoot.exception.ResourceNotFoundException;
import com.knoot.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RoadmapService {

    private final RoadmapRepository roadmapRepository;
    private final IdeaRepository ideaRepository;
    private final ConnectionRepository connectionRepository;

    public RoadmapService(RoadmapRepository roadmapRepository, IdeaRepository ideaRepository, ConnectionRepository connectionRepository) {
        this.roadmapRepository = roadmapRepository;
        this.ideaRepository = ideaRepository;
        this.connectionRepository = connectionRepository;
    }

    public RoadmapDto.GeneratedRoadmap generate(User user, UUID startIdeaId, int maxDepth) {
        Map<UUID, Idea> ideasMap = ideaRepository.findAllByUserId(user.getId())
            .stream().collect(Collectors.toMap(Idea::getId, i -> i));

        if (!ideasMap.containsKey(startIdeaId)) {
            throw new ResourceNotFoundException("Ideia inicial não encontrada.");
        }

        List<Connection> allConnections = connectionRepository.findAllConnectionsByUserId(user.getId());

        Set<ConnectionType> followTypes = Set.of(ConnectionType.depende_de, ConnectionType.explica, ConnectionType.complementa);

        Map<UUID, List<UUID>> adj = new HashMap<>();
        Map<UUID, Integer> depCount = new HashMap<>();
        ideasMap.keySet().forEach(id -> { adj.put(id, new ArrayList<>()); depCount.put(id, 0); });

        for (Connection c : allConnections) {
            if (!followTypes.contains(c.getType())) continue;
            UUID src = c.getSourceIdea().getId();
            UUID tgt = c.getTargetIdea().getId();
            adj.computeIfAbsent(src, k -> new ArrayList<>()).add(tgt);
            if (c.getType() == ConnectionType.depende_de) {
                adj.computeIfAbsent(tgt, k -> new ArrayList<>()).add(src);
                depCount.merge(src, 1, Integer::sum);
            }
        }

        Set<UUID> visited = new LinkedHashSet<>();
        Queue<UUID> queue = new LinkedList<>();
        Map<UUID, Integer> depthMap = new HashMap<>();
        queue.add(startIdeaId);
        depthMap.put(startIdeaId, 0);

        while (!queue.isEmpty()) {
            UUID current = queue.poll();
            if (visited.contains(current)) continue;
            int depth = depthMap.getOrDefault(current, 0);
            if (depth > maxDepth) continue;
            visited.add(current);
            for (UUID neighbor : adj.getOrDefault(current, List.of())) {
                if (!visited.contains(neighbor)) {
                    depthMap.put(neighbor, depth + 1);
                    queue.add(neighbor);
                }
            }
        }

        List<UUID> sorted = visited.stream()
            .sorted(Comparator.comparingInt(id -> depCount.getOrDefault(id, 0)))
            .toList();

        List<RoadmapDto.RoadmapEntry> entries = new ArrayList<>();
        for (int i = 0; i < sorted.size(); i++) {
            entries.add(new RoadmapDto.RoadmapEntry(i + 1, IdeaDto.IdeaResponse.from(ideasMap.get(sorted.get(i)))));
        }

        return new RoadmapDto.GeneratedRoadmap(IdeaDto.IdeaSummary.from(ideasMap.get(startIdeaId)), entries.size(), entries);
    }

    public List<RoadmapDto.RoadmapSummary> listAll(User user) {
        return roadmapRepository.findAllByUserId(user.getId())
            .stream().map(RoadmapDto.RoadmapSummary::from).toList();
    }

    public RoadmapDto.RoadmapResponse getById(User user, UUID id) {
        return RoadmapDto.RoadmapResponse.from(
            roadmapRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Roadmap não encontrado."))
        );
    }

    @Transactional
    public RoadmapDto.RoadmapResponse save(User user, RoadmapDto.SaveRequest req) {
        Roadmap roadmap = new Roadmap();
        roadmap.setUser(user);
        roadmap.setTitle(req.title());
        roadmap.setDescription(req.description());

        for (RoadmapDto.StepRequest s : req.steps()) {
            Idea idea = ideaRepository.findByIdAndUserId(s.ideaId(), user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Ideia " + s.ideaId() + " não encontrada."));
            RoadmapStep step = new RoadmapStep();
            step.setRoadmap(roadmap);
            step.setIdea(idea);
            step.setStepOrder(s.stepOrder());
            step.setNote(s.note());
            roadmap.getSteps().add(step);
        }

        return RoadmapDto.RoadmapResponse.from(roadmapRepository.save(roadmap));
    }

    @Transactional
    public void delete(User user, UUID id) {
        Roadmap roadmap = roadmapRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Roadmap não encontrado."));
        roadmapRepository.delete(roadmap);
    }
}
