package com.gamestore.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import lombok.Data;

@Data
public class CheckoutRequest {

    @NotEmpty
    private List<@Valid CheckoutItemRequest> items;
}
