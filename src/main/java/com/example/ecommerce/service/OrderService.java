package com.example.ecommerce.service;

import com.example.ecommerce.entity.Order;
import com.example.ecommerce.entity.Product;
import com.example.ecommerce.exception.BadRequestException;
import com.example.ecommerce.exception.ResourceNotFoundException;
import com.example.ecommerce.repository.OrderRepository;
import com.example.ecommerce.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    @Autowired
    public OrderService(OrderRepository orderRepository, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public Order placeOrder(Order orderRequest) {
        // 1. Check if product exists
        Product product = productRepository.findById(orderRequest.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + orderRequest.getProductId()));

        // 2. Check stock availability before order
        if (product.getStockQuantity() < orderRequest.getQuantity()) {
            throw new BadRequestException("Out of stock. Requested: " + orderRequest.getQuantity() + ", Available: " + product.getStockQuantity());
        }

        // 3. Reject if insufficient stock is already handled above

        // 4. Calculate total price
        BigDecimal totalPrice = product.getPrice().multiply(BigDecimal.valueOf(orderRequest.getQuantity()));
        
        // 5. Reduce stock after successful order
        product.setStockQuantity(product.getStockQuantity() - orderRequest.getQuantity());
        productRepository.save(product);

        // 6. Create and save order
        Order order = new Order();
        order.setProductId(product.getProductId());
        order.setQuantity(orderRequest.getQuantity());
        order.setTotalPrice(totalPrice);
        order.setOrderDate(LocalDateTime.now());

        return orderRepository.save(order);
    }
}
