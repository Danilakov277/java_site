package com.gamestore.config;

import com.zaxxer.hikari.HikariDataSource;
import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.OptionalLong;
import java.util.stream.Stream;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;
import javax.sql.DataSource;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.util.FileSystemUtils;

@Configuration
@Profile("embedded-pg")
public class EmbeddedPostgresConfig {

    @Bean(destroyMethod = "close")
    public EmbeddedPostgres embeddedPostgres() throws IOException {
        Path dataDir =
                Path.of(System.getProperty("user.home"), ".game-store", "embedded-pg-data");
        prepareDataDirectory(dataDir);
        try {
            return EmbeddedPostgres.builder()
                    .setCleanDataDirectory(false)
                    .setDataDirectory(dataDir.toFile())
                    .setPort(0)
                    .start();
        } catch (IllegalStateException e) {
            if (e.getMessage() != null && e.getMessage().contains("could not lock")) {
                throw new IllegalStateException(
                        "Каталог встроенного Postgres уже занят другим процессом (часто это второй запуск "
                                + "game-store, пока первый ещё работает). Остановите лишний Java-процесс "
                                + "(например, тот, что слушает порт 8080), затем запустите снова. Каталог: "
                                + dataDir.toAbsolutePath(),
                        e);
            }
            throw e;
        }
    }

    /**
     * After a crashed init, the data dir can be non-empty without
     * {@code PG_VERSION}; initdb then fails. Remove that junk but keep a valid cluster.
     */
    private static void prepareDataDirectory(Path dataDir) throws IOException {
        if (Files.isDirectory(dataDir) && !Files.exists(dataDir.resolve("PG_VERSION"))) {
            try (Stream<Path> entries = Files.list(dataDir)) {
                if (entries.findFirst().isPresent()) {
                    FileSystemUtils.deleteRecursively(dataDir);
                }
            }
        }
        Files.createDirectories(dataDir);
        clearStaleEmbeddedPgArtifacts(dataDir);
    }

    private static void clearStaleEmbeddedPgArtifacts(Path dataDir) throws IOException {
        Path pidFile = dataDir.resolve("postmaster.pid");
        Path lockFile = dataDir.resolve("epg-lock");
        if (Files.exists(pidFile)) {
            OptionalLong pid = parsePostmasterPid(pidFile);
            boolean dead =
                    !pid.isPresent() || ProcessHandle.of(pid.getAsLong()).isEmpty();
            if (dead) {
                Files.deleteIfExists(pidFile);
                Files.deleteIfExists(lockFile);
            }
        } else {
            Files.deleteIfExists(lockFile);
        }
    }

    private static OptionalLong parsePostmasterPid(Path pidFile) {
        try {
            String line =
                    Files.readString(pidFile).lines().findFirst().orElse("").trim();
            if (line.isEmpty()) {
                return OptionalLong.empty();
            }
            return OptionalLong.of(Long.parseLong(line));
        } catch (Exception e) {
            return OptionalLong.empty();
        }
    }

    @Bean
    public DataSource dataSource(EmbeddedPostgres embeddedPostgres) throws SQLException {
        try (Connection c = DriverManager.getConnection(embeddedPostgres.getJdbcUrl("postgres", "postgres"));
                Statement st = c.createStatement()) {
            try {
                st.execute("CREATE DATABASE gamestore");
            } catch (SQLException e) {
                if (!"42P04".equals(e.getSQLState())) {
                    throw e;
                }
            }
        }
        HikariDataSource ds = new HikariDataSource();
        ds.setJdbcUrl(embeddedPostgres.getJdbcUrl("postgres", "gamestore"));
        ds.setUsername("postgres");
        ds.setDriverClassName("org.postgresql.Driver");
        return ds;
    }
}
