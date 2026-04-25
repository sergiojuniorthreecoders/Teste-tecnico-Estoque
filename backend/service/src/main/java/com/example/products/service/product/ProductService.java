package com.example.products.service.product;

import com.example.products.dto.request.product.ProductPatchDTO;
import com.example.products.dto.request.product.ProductRequestDTO;
import com.example.products.dto.response.product.PagedResponseDTO;
import com.example.products.dto.response.product.ProductResponseDTO;

import java.util.UUID;

public interface ProductService {

    ProductResponseDTO create(ProductRequestDTO dto);

    ProductResponseDTO findById(UUID id);

    PagedResponseDTO<ProductResponseDTO> findAll(int page, int pageSize, Boolean active, String search);

    ProductResponseDTO update(UUID id, ProductRequestDTO dto);

    ProductResponseDTO patch(UUID id, ProductPatchDTO dto);

    void delete(UUID id);
}
