package com.smartfacility.monitoring.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.smartfacility.monitoring.entity.Alert;
import com.smartfacility.monitoring.entity.Device;
import com.smartfacility.monitoring.entity.Threshold;
import com.smartfacility.monitoring.repository.AlertRepository;
import com.smartfacility.monitoring.repository.ThresholdRepository;

@Service
public class AlertService {

    private final AlertRepository alertRepository;
    private final ThresholdRepository thresholdRepository;
    private final DeviceService deviceService;

    public AlertService(AlertRepository alertRepository,
                        ThresholdRepository thresholdRepository,
                        DeviceService deviceService) {
        this.alertRepository = alertRepository;
        this.thresholdRepository = thresholdRepository;
        this.deviceService = deviceService;
    }

   
    public void checkAndGenerateAlert(Device device, String sensorType, Double value) {

        
        Threshold threshold =
            thresholdRepository.findBySensorType(sensorType)
                .orElse(null);

        if (threshold == null) {
            return; 
        }

        double warningThreshold = threshold.getMinValue();
        double criticalThreshold = threshold.getMaxValue();

      
        if (value <= warningThreshold) {
            return;
        }

        String severity =
                value > criticalThreshold ? "CRITICAL" : "WARNING";

       
        Alert latestAlert =
            alertRepository.findTopByDeviceAndSensorTypeOrderByTimestampDesc(
                device, sensorType
            );

        if (latestAlert != null &&
            latestAlert.getSeverity().equals(severity) &&
            latestAlert.getAlertStatus() != Alert.AlertStatus.RESOLVED) {
            return;
        }

        Alert alert = new Alert();
        alert.setDevice(device);
        alert.setSensorType(sensorType);
        alert.setActualValue(value);
        alert.setSeverity(severity);
        alert.setTimestamp(LocalDateTime.now());

        String sensorName =
                sensorType.equals("TEMPERATURE") ? "Temperature" :
                sensorType.equals("HUMIDITY") ? "Humidity" :
                sensorType.equals("POWER") ? "Power consumption" :
                sensorType;

        String unit =
                sensorType.equals("TEMPERATURE") ? "°C" :
                sensorType.equals("HUMIDITY") ? "%" :
                sensorType.equals("POWER") ? " W" :
                "";

        String message;
        if ("CRITICAL".equals(severity)) {
            message = sensorName + " is " +
                      String.format("%.1f", value - criticalThreshold) + unit +
                      " above the critical threshold (" + criticalThreshold + unit + ").";
        } else {
            message = sensorName + " is " +
                      String.format("%.1f", value - warningThreshold) + unit +
                      " above the warning threshold (" + warningThreshold + unit + ").";
        }

        alert.setMessage(message);

       
        alert.setAlertStatus(Alert.AlertStatus.ACTIVE);

        
        if ("CRITICAL".equals(severity)) {
            device.setHealthStatus("CRITICAL");
        } else if ("WARNING".equals(severity)
                && "OK".equalsIgnoreCase(device.getHealthStatus())) {
            device.setHealthStatus("WARNING");
        }

       
        deviceService.updateDevice(device);
        alertRepository.save(alert);
    }

    public List<Alert> getAllAlerts() {
        return alertRepository.findAll();
    }

   
    public Alert acknowledgeAlert(Long alertId) {
        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new RuntimeException("Alert not found"));

        if (alert.getAlertStatus() == Alert.AlertStatus.ACTIVE) {
            alert.setAlertStatus(Alert.AlertStatus.ACKNOWLEDGED);
            return alertRepository.save(alert);
        }

        return alert;
    }
}