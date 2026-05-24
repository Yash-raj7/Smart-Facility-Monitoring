package com.smartfacility.monitoring.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smartfacility.monitoring.dto.ThresholdRequest;
import com.smartfacility.monitoring.entity.Threshold;
import com.smartfacility.monitoring.service.ThresholdService;

@RestController
@RequestMapping("/admin/thresholds")
public class ThresholdController {

    private final ThresholdService thresholdService;

    public ThresholdController(ThresholdService thresholdService) {
        this.thresholdService = thresholdService;
    }

    
    @PostMapping
    public ResponseEntity<?> saveThreshold(@RequestBody ThresholdRequest request) {

        Threshold threshold =
            thresholdService
                .getThresholdBySensorType(request.getSensorType())
                .orElse(new Threshold());

        threshold.setSensorType(request.getSensorType());
        threshold.setMinValue(request.getMinValue());
        threshold.setMaxValue(request.getMaxValue());

        thresholdService.saveThreshold(threshold);

        return ResponseEntity.ok("Global threshold saved successfully");
    }

   
    @GetMapping
    public ResponseEntity<List<Threshold>> getAllThresholds() {
        return ResponseEntity.ok(thresholdService.getAllThresholds());
    }

    
    @GetMapping("/{sensorType}")
    public ResponseEntity<?> getThresholdBySensorType(
            @PathVariable String sensorType) {

        return thresholdService
            .getThresholdBySensorType(sensorType)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
}
