package com.example.products.repository.product;

import com.example.products.entity.product.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ProductRepository extends JpaRepository<Product, UUID> {

    @Query(value = "SELECT EXISTS (SELECT 1 FROM products WHERE LOWER(sku) = LOWER(:sku) AND deleted_at IS NULL)", nativeQuery = true)
    boolean existsBySkuIgnoreCase(@Param("sku") String sku);

    @Query(value = "SELECT EXISTS (SELECT 1 FROM products WHERE LOWER(sku) = LOWER(:sku) AND id <> :id AND deleted_at IS NULL)", nativeQuery = true)
    boolean existsBySkuIgnoreCaseAndIdNot(@Param("sku") String sku, @Param("id") UUID id);

    Page<Product> findByActive(boolean active, Pageable pageable);

    Page<Product> findByNameContainingIgnoreCaseOrSkuContainingIgnoreCase(
            String name, String sku, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.active = :active AND " +
           "(LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Product> findByActiveAndSearch(@Param("active") boolean active,
                                        @Param("search") String search,
                                        Pageable pageable);
}
