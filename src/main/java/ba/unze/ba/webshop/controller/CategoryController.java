package ba.unze.ba.webshop.controller;

import ba.unze.ba.webshop.dto.CategoryDTO;
import ba.unze.ba.webshop.model.Category;
import ba.unze.ba.webshop.repository.CategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryRepository categoryRepository;

    public CategoryController(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @GetMapping
    public List<CategoryDTO> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(c -> new CategoryDTO(c.getId(), c.getName(), c.getDescription()))
                .toList();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoryDTO> createCategory(@RequestBody CategoryDTO dto) {
        if (categoryRepository.existsByNameIgnoreCase(dto.name())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Kategorija već postoji");
        }
        Category saved = categoryRepository.save(new Category(dto.name(), dto.description()));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new CategoryDTO(saved.getId(), saved.getName(), saved.getDescription()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public CategoryDTO updateCategory(@PathVariable Long id, @RequestBody CategoryDTO dto) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Kategorija nije pronađena"));
        category.setName(dto.name());
        category.setDescription(dto.description());
        Category updated = categoryRepository.save(category);
        return new CategoryDTO(updated.getId(), updated.getName(), updated.getDescription());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Kategorija nije pronađena");
        }
        categoryRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}