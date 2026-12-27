package ba.unze.ba.webshop.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponseDTO(Long id, String status, BigDecimal totalPrice, String shippingAddress,
                               LocalDateTime createdAt, List<Item> items) {
    public record Item(Long productId, String productName, Integer quantity, BigDecimal priceAtPurchase) {}
}
