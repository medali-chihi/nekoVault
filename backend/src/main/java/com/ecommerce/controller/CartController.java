package com.ecommerce.controller;

import com.ecommerce.dto.CartAddRequest;
import com.ecommerce.dto.CartDto;
import com.ecommerce.dto.CartItemDto;
import com.ecommerce.dto.CartUpdateRequest;
import com.ecommerce.entity.Cart;
import com.ecommerce.entity.CartItem;
import com.ecommerce.entity.Product;
import com.ecommerce.entity.User;
import com.ecommerce.repository.CartItemRepository;
import com.ecommerce.repository.CartRepository;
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

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.springframework.http.HttpStatus.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    @PostMapping("/add")
    @Transactional
    public CartDto add(@Valid @RequestBody CartAddRequest request, Authentication authentication) {
        Long authId = ((AuthUserPrincipal) authentication.getPrincipal()).getId();
        if (!authId.equals(request.getUserId())) {
            throw new ResponseStatusException(FORBIDDEN, "Cannot modify another user's cart");
        }
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "User not found"));
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Product not found"));

        Cart cart = cartRepository.findByUser_Id(user.getId())
                .orElseGet(() -> cartRepository.save(Cart.builder().user(user).build()));

        cartItemRepository.findByCart_IdAndProduct_Id(cart.getId(), product.getId())
                .ifPresentOrElse(
                        existing -> {
                            existing.setQuantity(existing.getQuantity() + request.getQuantity());
                            cartItemRepository.save(existing);
                        },
                        () -> cartItemRepository.save(CartItem.builder()
                                .cart(cart).product(product).quantity(request.getQuantity()).build())
                );

        return buildCartDto(request.getUserId(), authentication);
    }

    @GetMapping("/{userId}")
    public CartDto get(@PathVariable Long userId, Authentication authentication) {
        return buildCartDto(userId, authentication);
    }

    @DeleteMapping("/remove/{cartItemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void remove(@PathVariable Long cartItemId, Authentication authentication) {
        CartItem item = cartItemRepository.findByIdWithCartAndProduct(cartItemId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Cart item not found"));
        assertSameUser(item.getCart().getUser().getId(), authentication);
        cartItemRepository.delete(item);
    }

    @PutMapping("/update")
    @Transactional
    public CartDto update(@Valid @RequestBody CartUpdateRequest request, Authentication authentication) {
        CartItem item = cartItemRepository.findByIdWithCartAndProduct(request.getCartItemId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Cart item not found"));
        assertSameUser(item.getCart().getUser().getId(), authentication);
        item.setQuantity(request.getQuantity());
        cartItemRepository.save(item);
        return buildCartDto(item.getCart().getUser().getId(), authentication);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private CartDto buildCartDto(Long userId, Authentication authentication) {
        assertSameUser(userId, authentication);
        Optional<Cart> withItems = cartRepository.findByUserIdWithItems(userId);
        if (withItems.isPresent()) {
            return toDto(withItems.get());
        }
        return cartRepository.findByUser_Id(userId)
                .map(c -> CartDto.builder().cartId(c.getId()).userId(userId).items(List.of()).total(BigDecimal.ZERO).build())
                .orElse(CartDto.builder().cartId(null).userId(userId).items(List.of()).total(BigDecimal.ZERO).build());
    }

    private void assertSameUser(Long userId, Authentication authentication) {
        Long authId = ((AuthUserPrincipal) authentication.getPrincipal()).getId();
        if (!authId.equals(userId)) {
            throw new ResponseStatusException(FORBIDDEN, "Cannot access another user's cart");
        }
    }

    private CartDto toDto(Cart cart) {
        List<CartItemDto> lines = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        for (CartItem ci : cart.getItems()) {
            BigDecimal unit = ci.getProduct().getPrice();
            BigDecimal line = unit.multiply(BigDecimal.valueOf(ci.getQuantity()));
            total = total.add(line);
            lines.add(CartItemDto.builder()
                    .id(ci.getId())
                    .productId(ci.getProduct().getId())
                    .productName(ci.getProduct().getName())
                    .quantity(ci.getQuantity())
                    .unitPrice(unit)
                    .lineTotal(line)
                    .build());
        }
        return CartDto.builder()
                .cartId(cart.getId())
                .userId(cart.getUser().getId())
                .items(lines)
                .total(total)
                .build();
    }
}
