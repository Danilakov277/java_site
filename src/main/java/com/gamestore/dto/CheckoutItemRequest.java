package com.gamestore.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CheckoutItemRequest {

    @NotNull
    private Long gameId;

    @NotNull
    @Min(1)
    private Integer quantity;
}
