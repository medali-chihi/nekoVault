package com.ecommerce.repository;

import com.ecommerce.entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {

    Optional<Cart> findByUser_Id(Long userId);

    @Query("SELECT c FROM Cart c JOIN FETCH c.user WHERE c.user.id = :userId")
    Optional<Cart> findByUserIdWithUser(@Param("userId") Long userId);

    /**
     * Loads cart with items (JOIN FETCH). Only returns a result when the cart has items.
     * Use findByUser_Id for empty-cart checks.
     */
    @Query("SELECT DISTINCT c FROM Cart c JOIN FETCH c.user JOIN FETCH c.items i JOIN FETCH i.product p JOIN FETCH p.category WHERE c.user.id = :userId")
    Optional<Cart> findByUserIdWithItems(@Param("userId") Long userId);
}
