package com.knoot.service;

import com.knoot.dto.ConnectionDto;
import com.knoot.entity.Connection;
import com.knoot.entity.Idea;
import com.knoot.entity.User;
import com.knoot.exception.BadRequestException;
import com.knoot.exception.ConflictException;
import com.knoot.exception.ResourceNotFoundException;
import com.knoot.repository.ConnectionRepository;
import com.knoot.repository.IdeaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
public class ConnectionService {

    private final ConnectionRepository connectionRepository;
    private final IdeaRepository ideaRepository;

    public ConnectionService(ConnectionRepository connectionRepository, IdeaRepository ideaRepository) {
        this.connectionRepository = connectionRepository;
        this.ideaRepository = ideaRepository;
    }

    public List<ConnectionDto.ConnectionResponse> listAll(User user) {
        return connectionRepository.findAllByUserId(user.getId())
            .stream().map(ConnectionDto.ConnectionResponse::from).toList();
    }

    public List<ConnectionDto.ConnectionResponse> listByIdea(User user, UUID ideaId) {
        ideaRepository.findByIdAndUserId(ideaId, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Ideia não encontrada."));
        return connectionRepository.findByIdeaIdAndUserId(ideaId, user.getId())
            .stream().map(ConnectionDto.ConnectionResponse::from).toList();
    }

    @Transactional
    public ConnectionDto.ConnectionResponse create(User user, ConnectionDto.CreateRequest req) {
        if (req.sourceIdeaId().equals(req.targetIdeaId())) {
            throw new BadRequestException("Uma ideia não pode se conectar a si mesma.");
        }
        Idea source = ideaRepository.findByIdAndUserId(req.sourceIdeaId(), user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Ideia de origem não encontrada."));
        Idea target = ideaRepository.findByIdAndUserId(req.targetIdeaId(), user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Ideia de destino não encontrada."));
        if (connectionRepository.existsBySourceIdeaIdAndTargetIdeaIdAndType(req.sourceIdeaId(), req.targetIdeaId(), req.type())) {
            throw new ConflictException("Essa conexão já existe.");
        }
        Connection conn = new Connection();
        conn.setSourceIdea(source);
        conn.setTargetIdea(target);
        conn.setType(req.type());
        conn.setDescription(req.description());
        return ConnectionDto.ConnectionResponse.from(connectionRepository.save(conn));
    }

    @Transactional
    public ConnectionDto.ConnectionResponse update(User user, UUID id, ConnectionDto.UpdateRequest req) {
        Connection conn = connectionRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Conexão não encontrada."));
        if (req.type()        != null) conn.setType(req.type());
        if (req.description() != null) conn.setDescription(req.description());
        return ConnectionDto.ConnectionResponse.from(connectionRepository.save(conn));
    }

    @Transactional
    public void delete(User user, UUID id) {
        Connection conn = connectionRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Conexão não encontrada."));
        connectionRepository.delete(conn);
    }
}
