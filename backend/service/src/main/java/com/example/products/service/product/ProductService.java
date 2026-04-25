package com.example.products.service.product;

import com.example.products.dto.request.product.ProductPatchDTO;
import com.example.products.dto.request.product.ProductRequestDTO;
import com.example.products.dto.response.product.PagedResponseDTO;
import com.example.products.dto.response.product.ProductResponseDTO;

public interface ProductService {

    ProductResponseDTO create(ProductRequestDTO dto);

    ProductResponseDTO findById(Long id);

    PagedResponseDTO<ProductResponseDTO> findAll(int page, int pageSize, Boolean active, String search);

    ProductResponseDTO update(Long id, ProductRequestDTO dto);

    ProductResponseDTO patch(Long id, ProductPatchDTO dto);

    void delete(Long id);
}
