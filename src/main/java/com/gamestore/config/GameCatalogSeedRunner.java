package com.gamestore.config;

import com.gamestore.model.Game;
import com.gamestore.repository.GameRepository;
import java.math.BigDecimal;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GameCatalogSeedRunner {

    private static final Logger log = LoggerFactory.getLogger(GameCatalogSeedRunner.class);

    @Bean
    CommandLineRunner seedGamesIfNeeded(AppSeedProperties properties, GameRepository gameRepository) {
        return args -> {
            if (!properties.isSeedGames()) {
                return;
            }

            List<Game> seedGames =
                    List.of(
                            game("Cyber Rush", "Fast cyberpunk action with city chases and hacking missions.", "Action", 2024, "1299.00", 12, "/seed-images/cyber-rush.svg"),
                            game("Starfront Legends", "Tactical space opera with fleet battles and heroic squads.", "Strategy", 2023, "1599.00", 7, "/seed-images/starfront-legends.svg"),
                            game("Neon Drift", "Arcade racing through glowing megacities and midnight highways.", "Racing", 2022, "999.00", 15, "/seed-images/neon-drift.svg"),
                            game("Iron Vault", "A hard sci-fi shooter about storming orbital fortresses.", "Shooter", 2021, "1799.00", 9, "/seed-images/iron-vault.svg"),
                            game("Ember Fall", "Story-driven fantasy RPG with dragons, ruins, and ancient magic.", "RPG", 2020, "1499.00", 11, "/seed-images/ember-fall.svg"),
                            game("Skyforge Arena", "Online arena battles with classes, relics, and ranked seasons.", "MOBA", 2024, "499.00", 99, "/seed-images/skyforge-arena.svg"),
                            game("Polar Shadow", "Survival thriller in a frozen research complex.", "Survival", 2022, "1199.00", 8, "/seed-images/polar-shadow.svg"),
                            game("Quantum Arena", "Competitive sci-fi shooter with teleport tactics.", "FPS", 2023, "1399.00", 14, "/seed-images/quantum-arena.svg"),
                            game("Relic Hunters", "Co-op adventure about lost temples and dangerous artifacts.", "Adventure", 2021, "1099.00", 10, "/seed-images/relic-hunters.svg"),
                            game("Night Circuit", "Stylish racing game with synthwave soundtrack and drift battles.", "Arcade", 2024, "899.00", 16, "/seed-images/night-circuit.svg"));

            int created = 0;
            for (Game game : seedGames) {
                if (gameRepository.existsByTitleIgnoreCase(game.getTitle())) {
                    continue;
                }
                gameRepository.save(game);
                created++;
            }

            if (created > 0) {
                log.info("Добавлено стартовых игр: {}", created);
            }
        };
    }

    private Game game(
            String title,
            String description,
            String genre,
            int releaseYear,
            String price,
            int stockQuantity,
            String imageUrl) {
        return Game.builder()
                .title(title)
                .description(description)
                .genre(genre)
                .releaseYear(releaseYear)
                .price(new BigDecimal(price))
                .stockQuantity(stockQuantity)
                .imageUrl(imageUrl)
                .build();
    }
}
