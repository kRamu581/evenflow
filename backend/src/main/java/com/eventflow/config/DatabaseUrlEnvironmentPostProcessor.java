package com.eventflow.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Supports hosting providers that expose a single PostgreSQL connection URL
 * (for example Render's {@code DATABASE_URL}) instead of discrete DB_* variables.
 *
 * <p>Accepted forms:
 * <pre>
 * postgres://user:password@host:5432/database
 * postgresql://user:password@host:5432/database?sslmode=require
 * </pre>
 *
 * <p>The derived properties are registered first, so they take precedence over the
 * defaults in {@code application.properties}. An explicit {@code SPRING_DATASOURCE_URL}
 * always wins, which keeps the standard Spring Boot override working.
 */
public class DatabaseUrlEnvironmentPostProcessor implements EnvironmentPostProcessor, Ordered {

    static final String PROPERTY_SOURCE_NAME = "databaseUrl";
    private static final String DATABASE_URL = "DATABASE_URL";
    private static final String SPRING_DATASOURCE_URL = "SPRING_DATASOURCE_URL";

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String databaseUrl = environment.getProperty(DATABASE_URL);
        if (databaseUrl == null || databaseUrl.isBlank()) {
            return;
        }
        if (environment.getProperty(SPRING_DATASOURCE_URL) != null) {
            return;
        }

        URI uri;
        try {
            uri = URI.create(databaseUrl.trim());
        } catch (IllegalArgumentException ex) {
            return;
        }

        String scheme = uri.getScheme();
        if (scheme == null || !(scheme.equalsIgnoreCase("postgres") || scheme.equalsIgnoreCase("postgresql"))) {
            return;
        }

        String host = uri.getHost();
        String database = uri.getPath() == null ? "" : uri.getPath().replaceFirst("^/", "");
        String rawUserInfo = uri.getRawUserInfo();
        if (host == null || host.isBlank() || database.isBlank() || rawUserInfo == null || rawUserInfo.isBlank()) {
            return;
        }

        int port = uri.getPort() == -1 ? 5432 : uri.getPort();
        String jdbcUrl = "jdbc:postgresql://" + host + ":" + port + "/" + database;
        String query = uri.getRawQuery();
        if (query != null && !query.isBlank()) {
            jdbcUrl += "?" + query;
        }

        Map<String, Object> properties = new LinkedHashMap<>();
        properties.put("spring.datasource.url", jdbcUrl);

        int separator = rawUserInfo.indexOf(':');
        if (separator < 0) {
            properties.put("spring.datasource.username", decode(rawUserInfo));
        } else {
            properties.put("spring.datasource.username", decode(rawUserInfo.substring(0, separator)));
            properties.put("spring.datasource.password", decode(rawUserInfo.substring(separator + 1)));
        }

        environment.getPropertySources().addFirst(new MapPropertySource(PROPERTY_SOURCE_NAME, properties));
    }

    private static String decode(String value) {
        // URLDecoder treats '+' as a space; userinfo uses '+' literally.
        return URLDecoder.decode(value.replace("+", "%2B"), StandardCharsets.UTF_8);
    }

    @Override
    public int getOrder() {
        return Ordered.LOWEST_PRECEDENCE;
    }
}
