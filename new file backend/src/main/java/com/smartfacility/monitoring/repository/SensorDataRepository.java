package com.smartfacility.monitoring.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.smartfacility.monitoring.entity.SensorData;

public interface SensorDataRepository extends JpaRepository<SensorData, Long> {
}
