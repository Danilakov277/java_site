package com.gamestore.dto;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GameResponse {

    private Long id;
    private String title;
    private String description;
    private BigDecimal price;
    private String genre;
    private Integer releaseYear;
    private String imageUrl;
    private Integer stockQuantity;
}
