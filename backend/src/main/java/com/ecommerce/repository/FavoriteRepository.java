package com.ecommerce.repository;

import com.ecommerce.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {

    @Query("SELECT f FROM Favorite f JOIN FETCH f.product p JOIN FETCH p.category WHERE f.user.id = :userId ORDER BY f.id DESC")
    List<Favorite> findByUserIdWithProducts(@Param("userId") Long userId);

    Optional<Favorite> findByUser_IdAndProduct_Id(Long userId, Long productId);

    boolean existsByUser_IdAndProduct_Id(Long userId, Long productId);

    @Modifying
    @Query("DELETE FROM Favorite f WHERE f.product.id = :productId")
    void deleteByProduct_Id(@Param("productId") Long productId);

    void deleteByUser_IdAndProduct_Id(Long userId, Long productId);
}
