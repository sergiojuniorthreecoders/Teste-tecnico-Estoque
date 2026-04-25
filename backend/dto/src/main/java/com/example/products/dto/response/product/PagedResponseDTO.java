package com.example.products.dto.response.product;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
@Schema(description = "Resposta paginada")
public class PagedResponseDTO<T> {

    @Schema(description = "Lista de itens da página atual")
    private List<T> items;

    @Schema(description = "Total de registros", example = "42")
    private long total;

    @Schema(description = "Página atual", example = "1")
    private int page;

    @Schema(description = "Quantidade de itens por página", example = "10")
    private int pageSize;
}
