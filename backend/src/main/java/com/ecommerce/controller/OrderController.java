package com.ecommerce.controller;

import com.ecommerce.dto.OrderDto;
import com.ecommerce.dto.OrderItemDto;
import com.ecommerce.entity.*;
import com.ecommerce.repository.CartRepository;
import com.ecommerce.repository.OrderRepository;
import com.ecommerce.repository.UserRepository;
import com.ecommerce.security.AuthUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

import static org.springframework.http.HttpStatus.*;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;

    @PostMapping("/checkout/{userId}")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public OrderDto checkout(@PathVariable Long userId, Authentication authentication) {
        assertSameUser(userId, authentication);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "User not found"));

        Cart cart = cartRepository.findByUserIdWithItems(userId)
                .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "Cart is empty"));

        if (cart.getItems() == null || cart.getItems().isEmpty()) {
            throw new ResponseStatusException(BAD_REQUEST, "Cart is empty");
        }

        Order order = Order.builder()
                .user(user)
                .status(OrderStatus.CONFIRMED)
                .total(BigDecimal.ZERO)
                .build();

        BigDecimal total = BigDecimal.ZERO;
        for (CartItem ci : cart.getItems()) {
            BigDecimal lineTotal = ci.getProduct().getPrice()
                    .multiply(BigDecimal.valueOf(ci.getQuantity()));
            order.getItems().add(OrderItem.builder()
                    .order(order)
                    .product(ci.getProduct())
                    .quantity(ci.getQuantity())
                    .unitPrice(ci.getProduct().getPrice())
                    .lineTotal(lineTotal)
                    .build());
            total = total.add(lineTotal);
        }
        order.setTotal(total);
        Order saved = orderRepository.save(order);

        cart.getItems().clear();
        cartRepository.save(cart);

        return toDto(saved);
    }

    @GetMapping("/user/{userId}")
    public List<OrderDto> listForUser(@PathVariable Long userId, Authentication authentication) {
        assertSameUser(userId, authentication);
        return orderRepository.findByUserIdWithItems(userId).stream().map(this::toDto).toList();
    }

    @GetMapping("/{orderId}")
    public OrderDto getOrder(@PathVariable Long orderId, Authentication authentication) {
        Order order = orderRepository.findByIdWithItems(orderId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Order not found"));
        Long authId = ((AuthUserPrincipal) authentication.getPrincipal()).getId();
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_SUPERADMIN"));
        if (!isAdmin && !order.getUser().getId().equals(authId)) {
            throw new ResponseStatusException(FORBIDDEN, "Access denied");
        }
        return toDto(order);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private void assertSameUser(Long userId, Authentication authentication) {
        Long authId = ((AuthUserPrincipal) authentication.getPrincipal()).getId();
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_SUPERADMIN"));
        if (!isAdmin && !authId.equals(userId)) {
            throw new ResponseStatusException(FORBIDDEN, "Cannot access another user's orders");
        }
    }

    private OrderDto toDto(Order o) {
        List<OrderItemDto> items = o.getItems().stream().map(i -> OrderItemDto.builder()
                .id(i.getId())
                .productId(i.getProduct().getId())
                .productName(i.getProduct().getName())
                .productImageUrl(i.getProduct().getImageUrl())
                .quantity(i.getQuantity())
                .unitPrice(i.getUnitPrice())
                .lineTotal(i.getLineTotal())
                .build()).toList();
        return OrderDto.builder()
                .id(o.getId())
                .userId(o.getUser().getId())
                .status(o.getStatus())
                .total(o.getTotal())
                .createdAt(o.getCreatedAt())
                .items(items)
                .build();
    }
}
