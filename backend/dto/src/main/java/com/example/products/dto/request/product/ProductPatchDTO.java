package com.example.products.dto.request.product;

import jakarta.validation.constraints.Min;
import lombok.Data;

@Data
public class ProductPatchDTO {

    private String name;

    private String sku;

    @Min(value = 0, message = "Stock must be greater than or equal to 0")
    private Integer stock;

    private Boolean active;
}
