package com.example.products.service.impl.product;

import com.example.products.dto.request.product.ProductPatchDTO;
import com.example.products.dto.request.product.ProductRequestDTO;
import com.example.products.dto.response.product.PagedResponseDTO;
import com.example.products.dto.response.product.ProductResponseDTO;
import com.example.products.entity.product.Product;
import com.example.products.exception.BusinessException;
import com.example.products.exception.ResourceNotFoundException;
import com.example.products.repository.product.ProductRepository;
import com.example.products.service.product.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;

    @Override
    @Transactional
    public ProductResponseDTO create(ProductRequestDTO dto) {
        validateSkuUnique(dto.getSku(), null);
        validateStock(dto.getStock());

        Product product = Product.builder()
                .name(dto.getName())
                .sku(dto.getSku().toUpperCase())
                .stock(dto.getStock())
                .active(dto.getActive())
                .build();

        return toDTO(productRepository.save(product));
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponseDTO findById(UUID id) {
        return toDTO(getOrThrow(id));
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponseDTO<ProductResponseDTO> findAll(int page, int pageSize, Boolean active, String search) {
        if (pageSize > 100) pageSize = 100;
        if (page < 1) page = 1;

        String searchTerm = (search != null && !search.isBlank()) ? search.trim() : null;

        Pageable pageable = PageRequest.of(page - 1, pageSize);
        Page<Product> pageResult;
        if (active == null && searchTerm == null) {
            pageResult = productRepository.findAll(pageable);
        } else if (searchTerm == null) {
            pageResult = productRepository.findByActive(active, pageable);
        } else if (active == null) {
            pageResult = productRepository.findByNameContainingIgnoreCaseOrSkuContainingIgnoreCase(
                    searchTerm, searchTerm, pageable);
        } else {
            pageResult = productRepository.findByActiveAndSearch(active, searchTerm, pageable);
        }

        return PagedResponseDTO.<ProductResponseDTO>builder()
                .items(pageResult.getContent().stream()
                        .map(this::toDTO)
                        .collect(Collectors.toList()))
                .total(pageResult.getTotalElements())
                .page(page)
                .pageSize(pageSize)
                .build();
    }

    @Override
    @Transactional
    public ProductResponseDTO update(UUID id, ProductRequestDTO dto) {
        Product product = getOrThrow(id);
        validateSkuUnique(dto.getSku(), id);
        validateStock(dto.getStock());

        product.setName(dto.getName());
        product.setSku(dto.getSku().toUpperCase());
        product.setStock(dto.getStock());
        product.setActive(dto.getActive());

        return toDTO(productRepository.save(product));
    }

    @Override
    @Transactional
    public ProductResponseDTO patch(UUID id, ProductPatchDTO dto) {
        Product product = getOrThrow(id);

        if (dto.getName() != null) {
            product.setName(dto.getName());
        }
        if (dto.getSku() != null) {
            validateSkuUnique(dto.getSku(), id);
            product.setSku(dto.getSku().toUpperCase());
        }
        if (dto.getStock() != null) {
            validateStock(dto.getStock());
            product.setStock(dto.getStock());
        }
        if (dto.getActive() != null) {
            product.setActive(dto.getActive());
        }

        return toDTO(productRepository.save(product));
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        Product product = getOrThrow(id);
        product.setDeletedAt(LocalDateTime.now());
        productRepository.save(product);
    }

    private Product getOrThrow(UUID id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produto", id));
    }

    private void validateSkuUnique(String sku, UUID excludeId) {
        boolean exists = excludeId == null
                ? productRepository.existsBySkuIgnoreCase(sku)
                : productRepository.existsBySkuIgnoreCaseAndIdNot(sku, excludeId);

        if (exists) {
            throw new BusinessException(
                    "SKU já cadastrado", "SKU_DUPLICATE", "sku", HttpStatus.CONFLICT);
        }
    }

    private void validateStock(int stock) {
        if (stock < 0) {
            throw new BusinessException(
                    "Estoque não pode ser negativo", "NEGATIVE_STOCK", "stock", HttpStatus.BAD_REQUEST);
        }
    }

    private ProductResponseDTO toDTO(Product product) {
        return ProductResponseDTO.builder()
                .id(product.getId())
                .name(product.getName())
                .sku(product.getSku())
                .stock(product.getStock())
                .active(product.getActive())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }
}
