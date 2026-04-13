package com.ecommerce.repository;

import com.ecommerce.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    @Query("SELECT ci FROM CartItem ci JOIN FETCH ci.cart c JOIN FETCH c.user JOIN FETCH ci.product WHERE ci.id = :id")
    Optional<CartItem> findByIdWithCartAndProduct(Long id);

    Optional<CartItem> findByCart_IdAndProduct_Id(Long cartId, Long productId);
}
