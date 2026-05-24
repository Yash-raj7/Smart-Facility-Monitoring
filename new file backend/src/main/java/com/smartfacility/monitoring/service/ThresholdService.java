package com.smartfacility.monitoring.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.smartfacility.monitoring.entity.Threshold;
import com.smartfacility.monitoring.repository.ThresholdRepository;

@Service
public class ThresholdService {

    private final ThresholdRepository thresholdRepository;

    public ThresholdService(ThresholdRepository thresholdRepository) {
        this.thresholdRepository = thresholdRepository;
    }

   
    public Threshold saveThreshold(Threshold threshold) {
        return thresholdRepository.save(threshold);
    }

    
    public Optional<Threshold> getThresholdBySensorType(String sensorType) {
        return thresholdRepository.findBySensorType(sensorType);
    }

   
    public List<Threshold> getAllThresholds() {
        return thresholdRepository.findAll();
    }
}