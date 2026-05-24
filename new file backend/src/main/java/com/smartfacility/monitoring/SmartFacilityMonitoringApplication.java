package com.smartfacility.monitoring;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EnableJpaRepositories(basePackages = "com.smartfacility.monitoring.repository")
public class SmartFacilityMonitoringApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartFacilityMonitoringApplication.class, args);
    }
}
