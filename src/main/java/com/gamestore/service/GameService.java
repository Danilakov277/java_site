package com.gamestore.service;

import com.gamestore.dto.GameRequest;
import com.gamestore.dto.GameResponse;
import com.gamestore.model.Game;
import com.gamestore.repository.GameRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GameService {

    private final GameRepository gameRepository;

    public GameService(GameRepository gameRepository) {
        this.gameRepository = gameRepository;
    }

    public List<GameResponse> findAll() {
        return gameRepository.findAll().stream().map(this::toResponse).toList();
    }

    public GameResponse findById(Long id) {
        Game game =
                gameRepository
                        .findById(id)
                        .orElseThrow(() -> new IllegalArgumentException("Игра не найдена: " + id));
        return toResponse(game);
    }

    @Transactional
    public GameResponse create(GameRequest request) {
        Game game = fromRequest(request);
        return toResponse(gameRepository.save(game));
    }

    @Transactional
    public GameResponse update(Long id, GameRequest request) {
        Game game =
                gameRepository
                        .findById(id)
                        .orElseThrow(() -> new IllegalArgumentException("Игра не найдена: " + id));
        game.setTitle(request.getTitle());
        game.setDescription(request.getDescription());
        game.setPrice(request.getPrice());
        game.setGenre(request.getGenre());
        game.setReleaseYear(request.getReleaseYear());
        game.setImageUrl(request.getImageUrl());
        game.setStockQuantity(request.getStockQuantity());
        return toResponse(gameRepository.save(game));
    }

    @Transactional
    public void delete(Long id) {
        if (!gameRepository.existsById(id)) {
            throw new IllegalArgumentException("Игра не найдена: " + id);
        }
        gameRepository.deleteById(id);
    }

    private GameResponse toResponse(Game game) {
        return GameResponse.builder()
                .id(game.getId())
                .title(game.getTitle())
                .description(game.getDescription())
                .price(game.getPrice())
                .genre(game.getGenre())
                .releaseYear(game.getReleaseYear())
                .imageUrl(game.getImageUrl())
                .stockQuantity(game.getStockQuantity())
                .build();
    }

    private Game fromRequest(GameRequest request) {
        return Game.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .price(request.getPrice())
                .genre(request.getGenre())
                .releaseYear(request.getReleaseYear())
                .imageUrl(request.getImageUrl())
                .stockQuantity(request.getStockQuantity())
                .build();
    }
}
