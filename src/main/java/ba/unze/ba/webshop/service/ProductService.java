package ba.unze.ba.webshop.service;

import ba.unze.ba.webshop.dto.ProductRequestDTO;
import ba.unze.ba.webshop.dto.ProductResponseDTO;
import ba.unze.ba.webshop.model.Category;
import ba.unze.ba.webshop.model.Product;
import ba.unze.ba.webshop.repository.CategoryRepository;
import ba.unze.ba.webshop.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> getProducts(String name, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice) {
        String cleanName = (name != null && !name.isBlank()) ? name.trim() : null;
        return productRepository.searchProducts(cleanName, categoryId, minPrice, maxPrice)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponseDTO getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Proizvod nije pronađen"));
        return toResponseDTO(product);
    }

    @Transactional
    public ProductResponseDTO createProduct(ProductRequestDTO dto, String createdBy) {
        Product product = new Product();
        mapDtoToEntity(dto, product);
        product.setCreatedBy(createdBy);
        return toResponseDTO(productRepository.save(product));
    }

    @Transactional
    public ProductResponseDTO updateProduct(Long id, ProductRequestDTO dto) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Proizvod nije pronađen"));
        mapDtoToEntity(dto, product);
        return toResponseDTO(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Proizvod nije pronađen");
        }
        productRepository.deleteById(id);
    }

    private void mapDtoToEntity(ProductRequestDTO dto, Product product) {
        if (dto.name() == null || dto.name().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Naziv proizvoda je obavezan");
        }
        if (dto.price() == null || dto.price().compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cijena mora biti nula ili veća");
        }

        product.setName(dto.name().trim());
        product.setDescription(dto.description());
        product.setPrice(dto.price());
        product.setStock(dto.stock() != null ? dto.stock() : 0);
        product.setImageUrl(dto.imageUrl());

        if (dto.categoryId() != null) {
            Category category = categoryRepository.findById(dto.categoryId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Odabrana kategorija ne postoji"));
            product.setCategory(category);
        } else {
            product.setCategory(null);
        }
    }

    private ProductResponseDTO toResponseDTO(Product product) {
        Category category = product.getCategory();
        return new ProductResponseDTO(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getStock(),
                product.getImageUrl(),
                category != null ? category.getId() : null,
                category != null ? category.getName() : null,
                product.getCreatedBy()
        );
    }
}