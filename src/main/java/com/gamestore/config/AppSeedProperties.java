package com.gamestore.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "app")
@Getter
@Setter
public class AppSeedProperties {

    private boolean seedAdmin = false;
    private String seedAdminUsername = "admin";
    private String seedAdminPassword = "admin123";
}
