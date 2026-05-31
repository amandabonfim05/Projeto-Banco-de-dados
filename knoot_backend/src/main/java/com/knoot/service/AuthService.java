package com.knoot.service;

import com.knoot.dto.AuthDto;
import com.knoot.entity.User;
import com.knoot.exception.ConflictException;
import com.knoot.repository.UserRepository;
import com.knoot.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthDto.AuthResponse register(AuthDto.RegisterRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            throw new ConflictException("E-mail já cadastrado.");
        }
        User user = new User(req.name(), req.email(), passwordEncoder.encode(req.password()));
        user = userRepository.save(user);
        return new AuthDto.AuthResponse(AuthDto.UserResponse.from(user), jwtService.generateToken(user));
    }

    public AuthDto.AuthResponse login(AuthDto.LoginRequest req) {
        User user = userRepository.findByEmail(req.email())
            .orElseThrow(() -> new BadCredentialsException("Credenciais inválidas."));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Credenciais inválidas.");
        }
        return new AuthDto.AuthResponse(AuthDto.UserResponse.from(user), jwtService.generateToken(user));
    }
}
