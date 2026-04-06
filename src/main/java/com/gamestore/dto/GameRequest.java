package com.gamestore.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import lombok.Data;

@Data
public class GameRequest {

    @NotBlank
    @Size(max = 200)
    private String title;

    @Size(max = 2000)
    private String description;

    @NotNull
    @DecimalMin("0.01")
    private BigDecimal price;

    @Size(max = 64)
    private String genre;

    @Min(1970)
    @Max(2100)
    private Integer releaseYear;

    @Size(max = 1000)
    private String imageUrl;

    @NotNull
    @Min(0)
    private Integer stockQuantity;
}
