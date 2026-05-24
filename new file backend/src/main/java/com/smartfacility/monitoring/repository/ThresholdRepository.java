package com.smartfacility.monitoring.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartfacility.monitoring.entity.Threshold;

public interface ThresholdRepository extends JpaRepository<Threshold, Long> {

   
    Optional<Threshold> findBySensorType(String sensorType);
}
