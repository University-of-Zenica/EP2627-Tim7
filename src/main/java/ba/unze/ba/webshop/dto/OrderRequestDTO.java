package ba.unze.ba.webshop.dto;

import java.util.List;

public record OrderRequestDTO(String shippingAddress, List<Item> items) {
    // Namjerno nema cijene ni userId: to određuje server
    public record Item(Long productId, Integer quantity) {}
}
