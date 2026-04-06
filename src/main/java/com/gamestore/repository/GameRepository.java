package com.gamestore.repository;

import com.gamestore.model.Game;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GameRepository extends JpaRepository<Game, Long> {

    boolean existsByTitleIgnoreCase(String title);
}
