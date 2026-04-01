package com.gamestore.config;

import com.gamestore.model.Role;
import com.gamestore.model.User;
import com.gamestore.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminSeedRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeedRunner.class);

    @Bean
    CommandLineRunner seedAdminIfNeeded(
            AppSeedProperties seedProps,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {
            if (!seedProps.isSeedAdmin()) {
                return;
            }
            String u = seedProps.getSeedAdminUsername();
            if (userRepository.existsByUsername(u)) {
                return;
            }
            User admin =
                    User.builder()
                            .username(u)
                            .email(u + "@local")
                            .passwordHash(passwordEncoder.encode(seedProps.getSeedAdminPassword()))
                            .role(Role.ADMIN)
                            .build();
            userRepository.save(admin);
            log.info("Создан администратор: {} (отключите app.seed-admin в проде)", u);
        };
    }
}
