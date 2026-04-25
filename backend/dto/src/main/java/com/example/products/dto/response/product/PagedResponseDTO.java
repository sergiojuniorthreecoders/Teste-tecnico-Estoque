package com.example.products.dto.response.product;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class PagedResponseDTO<T> {

    private List<T> items;
    private long total;
    private int page;
    private int pageSize;
}
