package com.gamestore.service;

import com.gamestore.config.AppSeedProperties;
import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ImageStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS =
            Set.of(".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg");

    private final Path uploadRoot;

    public ImageStorageService(AppSeedProperties properties) {
        this.uploadRoot = Path.of(properties.getUploadsDir()).toAbsolutePath().normalize();
    }

    @PostConstruct
    void init() {
        try {
            Files.createDirectories(uploadRoot);
        } catch (IOException ex) {
            throw new IllegalStateException("Не удалось создать папку для загрузок", ex);
        }
    }

    public UploadTarget storeImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Выберите файл изображения");
        }

        String contentType = file.getContentType();
        if (contentType != null && !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("Можно загружать только изображения");
        }

        String originalName =
                StringUtils.cleanPath(file.getOriginalFilename() == null ? "image" : file.getOriginalFilename());
        String extension = extractExtension(originalName);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException("Поддерживаются PNG, JPG, JPEG, WEBP, GIF и SVG");
        }

        String storedFileName = UUID.randomUUID() + extension;
        Path target = uploadRoot.resolve(storedFileName).normalize();
        if (!target.startsWith(uploadRoot)) {
            throw new IllegalArgumentException("Некорректное имя файла");
        }

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new IllegalStateException("Не удалось сохранить изображение", ex);
        }

        return new UploadTarget(storedFileName, "/uploads/" + storedFileName);
    }

    public Path getUploadRoot() {
        return uploadRoot;
    }

    private String extractExtension(String originalName) {
        int dot = originalName.lastIndexOf('.');
        if (dot < 0 || dot == originalName.length() - 1) {
            throw new IllegalArgumentException("У файла должно быть расширение");
        }
        return originalName.substring(dot).toLowerCase(Locale.ROOT);
    }

    public record UploadTarget(String fileName, String url) {}
}
