package ba.unze.ba.webshop.service;

import ba.unze.ba.webshop.dto.OrderRequestDTO;
import ba.unze.ba.webshop.dto.OrderResponseDTO;
import ba.unze.ba.webshop.model.Order;
import ba.unze.ba.webshop.model.Product;
import ba.unze.ba.webshop.repository.OrderRepository;
import ba.unze.ba.webshop.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    // @Transactional: ako bilo koja stavka ne uspije, poništava se sve
    @Transactional
    public OrderResponseDTO createOrder(OrderRequestDTO dto, String userId) {
        if (dto.shippingAddress() == null || dto.shippingAddress().isBlank()) {
            throw bad("Adresa dostave je obavezna");
        }
        if (dto.items() == null || dto.items().isEmpty()) {
            throw bad("Korpa je prazna");
        }

        Order order = new Order(userId, dto.shippingAddress().trim());
        BigDecimal total = BigDecimal.ZERO;

        for (OrderRequestDTO.Item item : dto.items()) {
            if (item.productId() == null || item.quantity() == null || item.quantity() < 1) {
                throw bad("Neispravna stavka narudžbe");
            }
            Product product = productRepository.findById(item.productId())
                    .orElseThrow(() -> bad("Proizvod ne postoji"));
            if (productRepository.decreaseStock(product.getId(), item.quantity()) == 0) {
                throw bad("Nema dovoljno na zalihi: " + product.getName());
            }
            order.addItem(product, item.quantity());
            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(item.quantity())));
        }

        order.setTotalPrice(total);
        return toDTO(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponseDTO> getOrdersForUser(String userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream().map(this::toDTO).toList();
    }

    private ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private OrderResponseDTO toDTO(Order o) {
        return new OrderResponseDTO(o.getId(), o.getStatus(), o.getTotalPrice(), o.getShippingAddress(),
                o.getCreatedAt(), o.getItems().stream()
                .map(i -> new OrderResponseDTO.Item(i.getProduct().getId(), i.getProduct().getName(),
                        i.getQuantity(), i.getPriceAtPurchase()))
                .toList());
    }
}
