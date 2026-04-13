package com.ecommerce.controller;

import com.ecommerce.dto.CategoryDto;
import com.ecommerce.dto.FavoriteAddRequest;
import com.ecommerce.dto.ProductDto;
import com.ecommerce.entity.Favorite;
import com.ecommerce.entity.Product;
import com.ecommerce.entity.User;
import com.ecommerce.repository.FavoriteRepository;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.UserRepository;
import com.ecommerce.security.AuthUserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.springframework.http.HttpStatus.*;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
public class FavoriteController {

    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    @GetMapping("/{userId}")
    public List<ProductDto> list(@PathVariable Long userId, Authentication authentication) {
        assertSameUser(userId, authentication);
        return favoriteRepository.findByUserIdWithProducts(userId).stream()
                .map(Favorite::getProduct)
                .map(this::toDto)
                .toList();
    }

    @PostMapping("/add")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public void add(@Valid @RequestBody FavoriteAddRequest request, Authentication authentication) {
        assertSameUser(request.getUserId(), authentication);
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "User not found"));
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Product not found"));
        if (favoriteRepository.existsByUser_IdAndProduct_Id(user.getId(), product.getId())) {
            return;
        }
        favoriteRepository.save(Favorite.builder().user(user).product(product).build());
    }

    @DeleteMapping("/remove/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void remove(@PathVariable Long productId, Authentication authentication) {
        Long userId = ((AuthUserPrincipal) authentication.getPrincipal()).getId();
        favoriteRepository.deleteByUser_IdAndProduct_Id(userId, productId);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private void assertSameUser(Long userId, Authentication authentication) {
        Long authId = ((AuthUserPrincipal) authentication.getPrincipal()).getId();
        if (!authId.equals(userId)) {
            throw new ResponseStatusException(FORBIDDEN, "Cannot access another user's favorites");
        }
    }

    private ProductDto toDto(Product p) {
        CategoryDto cat = CategoryDto.builder()
                .id(p.getCategory().getId())
                .name(p.getCategory().getName())
                .build();
        return ProductDto.builder()
                .id(p.getId())
                .name(p.getName())
                .description(p.getDescription())
                .price(p.getPrice())
                .imageUrl(p.getImageUrl())
                .category(cat)
                .build();
    }
}
