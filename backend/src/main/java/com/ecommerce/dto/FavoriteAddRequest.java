package com.ecommerce.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class FavoriteAddRequest {
    @NotNull
    private Long userId;

    @NotNull
    private Long productId;
}
