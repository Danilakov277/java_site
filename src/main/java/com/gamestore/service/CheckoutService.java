package com.gamestore.service;

import com.gamestore.dto.CheckoutItemRequest;
import com.gamestore.dto.CheckoutItemResponse;
import com.gamestore.dto.CheckoutRequest;
import com.gamestore.dto.CheckoutResponse;
import com.gamestore.model.Game;
import com.gamestore.repository.GameRepository;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CheckoutService {

    private final GameRepository gameRepository;

    public CheckoutService(GameRepository gameRepository) {
        this.gameRepository = gameRepository;
    }

    @Transactional
    public CheckoutResponse checkout(CheckoutRequest request) {
        Map<Long, Integer> aggregated = aggregateQuantities(request.getItems());
        List<Game> games = gameRepository.findAllById(aggregated.keySet());
        if (games.size() != aggregated.size()) {
            throw new IllegalArgumentException("One or more games were not found");
        }

        Map<Long, Game> gamesById = new LinkedHashMap<>();
        for (Game game : games) {
            gamesById.put(game.getId(), game);
        }

        List<CheckoutItemResponse> purchasedItems = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (Map.Entry<Long, Integer> entry : aggregated.entrySet()) {
            Game game = gamesById.get(entry.getKey());
            int quantity = entry.getValue();
            int stock = game.getStockQuantity();

            if (stock < quantity) {
                throw new IllegalArgumentException(
                        "Not enough stock for " + game.getTitle() + ". Available: " + stock);
            }

            int stockLeft = stock - quantity;
            game.setStockQuantity(stockLeft);

            BigDecimal unitPrice = game.getPrice();
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(quantity));
            total = total.add(lineTotal);

            purchasedItems.add(
                    CheckoutItemResponse.builder()
                            .gameId(game.getId())
                            .title(game.getTitle())
                            .imageUrl(game.getImageUrl())
                            .quantity(quantity)
                            .unitPrice(unitPrice)
                            .lineTotal(lineTotal)
                            .stockLeft(stockLeft)
                            .build());
        }

        return CheckoutResponse.builder().items(purchasedItems).total(total).build();
    }

    private Map<Long, Integer> aggregateQuantities(List<CheckoutItemRequest> items) {
        Map<Long, Integer> aggregated = new LinkedHashMap<>();
        for (CheckoutItemRequest item : items) {
            aggregated.merge(item.getGameId(), item.getQuantity(), Integer::sum);
        }
        return aggregated;
    }
}
