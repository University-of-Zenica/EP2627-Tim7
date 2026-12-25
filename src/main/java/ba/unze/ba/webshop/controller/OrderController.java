package ba.unze.ba.webshop.controller;

import ba.unze.ba.webshop.dto.OrderRequestDTO;
import ba.unze.ba.webshop.dto.OrderResponseDTO;
import ba.unze.ba.webshop.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<OrderResponseDTO> create(@RequestBody OrderRequestDTO dto,
                                                   @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.createOrder(dto, jwt.getSubject()));
    }

    // userId dolazi isključivo iz tokena (zaštita od IDOR napada)
    @GetMapping("/my-orders")
    @PreAuthorize("hasRole('CUSTOMER')")
    public List<OrderResponseDTO> myOrders(@AuthenticationPrincipal Jwt jwt) {
        return orderService.getOrdersForUser(jwt.getSubject());
    }
}
