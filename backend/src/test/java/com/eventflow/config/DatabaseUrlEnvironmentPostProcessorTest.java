package com.eventflow.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.SpringApplication;
import org.springframework.mock.env.MockEnvironment;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class DatabaseUrlEnvironmentPostProcessorTest {

    private final DatabaseUrlEnvironmentPostProcessor processor = new DatabaseUrlEnvironmentPostProcessor();

    private void run(MockEnvironment environment) {
        processor.postProcessEnvironment(environment, new SpringApplication());
    }

    @Test
    void derivesDataSourcePropertiesFromPostgresUrl() {
        MockEnvironment environment = new MockEnvironment();
        environment.setProperty("DATABASE_URL",
                "postgresql://eventflow_user:p%40ss%2Bword@db.internal:5433/eventflow_db?sslmode=require");

        run(environment);

        assertEquals("jdbc:postgresql://db.internal:5433/eventflow_db?sslmode=require",
                environment.getProperty("spring.datasource.url"));
        assertEquals("eventflow_user", environment.getProperty("spring.datasource.username"));
        assertEquals("p@ss+word", environment.getProperty("spring.datasource.password"));
    }

    @Test
    void defaultsToPort5432AndAcceptsPostgresScheme() {
        MockEnvironment environment = new MockEnvironment();
        environment.setProperty("DATABASE_URL", "postgres://user:password@db.internal/eventflow_db");

        run(environment);

        assertEquals("jdbc:postgresql://db.internal:5432/eventflow_db",
                environment.getProperty("spring.datasource.url"));
        assertEquals("user", environment.getProperty("spring.datasource.username"));
        assertEquals("password", environment.getProperty("spring.datasource.password"));
    }

    @Test
    void doesNothingWithoutDatabaseUrl() {
        MockEnvironment environment = new MockEnvironment();

        run(environment);

        assertNull(environment.getProperty("spring.datasource.url"));
    }

    @Test
    void explicitSpringDatasourceUrlTakesPrecedence() {
        MockEnvironment environment = new MockEnvironment();
        environment.setProperty("DATABASE_URL", "postgres://user:password@db.internal/eventflow_db");
        environment.setProperty("SPRING_DATASOURCE_URL", "jdbc:postgresql://other/other_db");

        run(environment);

        assertNull(environment.getProperty("spring.datasource.url"));
    }
}
