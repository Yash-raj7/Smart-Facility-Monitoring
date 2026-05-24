package com.smartfacility.monitoring.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smartfacility.monitoring.dto.DeviceHealthRequest;
import com.smartfacility.monitoring.dto.TechnicianSensorDataRequest;
import com.smartfacility.monitoring.entity.Alert;
import com.smartfacility.monitoring.entity.Device;
import com.smartfacility.monitoring.repository.AlertRepository;
import com.smartfacility.monitoring.service.DeviceService;
import com.smartfacility.monitoring.service.SensorDataService;

@CrossOrigin(
    origins = "http://localhost:5173",
    methods = {
        RequestMethod.GET,
        RequestMethod.POST,
        RequestMethod.PUT,
        RequestMethod.DELETE,
        RequestMethod.OPTIONS
    }
)
@RestController
@RequestMapping("/technician")
public class TechnicianController {

    private final DeviceService deviceService;
    private final SensorDataService sensorDataService;
    private final AlertRepository alertRepository;

    public TechnicianController(DeviceService deviceService,
                                SensorDataService sensorDataService,
                                AlertRepository alertRepository) {
        this.deviceService = deviceService;
        this.sensorDataService = sensorDataService;
        this.alertRepository = alertRepository;
    }

   

    @PostMapping("/device-health")
    public ResponseEntity<Map<String, String>> updateDeviceHealth(
            @RequestBody DeviceHealthRequest request) {

        Device device = deviceService.getDeviceById(request.getDeviceId());

        if (device == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Device not found"));
        }

        List<Alert> acknowledgedAlerts =
            alertRepository.findByDeviceAndAlertStatus(
                device, Alert.AlertStatus.ACKNOWLEDGED);

        if (acknowledgedAlerts.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(Map.of("message",
                    "No acknowledged alerts available for resolution"));
        }

        Alert alertToResolve = acknowledgedAlerts.get(0);
        alertToResolve.setAlertStatus(Alert.AlertStatus.RESOLVED);
        alertRepository.save(alertToResolve);

        List<Alert> remainingAlerts =
            alertRepository.findByDeviceAndAlertStatusIn(
                device,
                List.of(Alert.AlertStatus.ACTIVE, Alert.AlertStatus.ACKNOWLEDGED));

        if (remainingAlerts.isEmpty()) {
            device.setHealthStatus("OK");
            deviceService.updateDevice(device);
        }

        return ResponseEntity.ok(
            Map.of("message", "Alert resolved successfully"));
    }

    

    @PostMapping("/sensor-data")
    public ResponseEntity<Map<String, String>> submitSensorData(
            @RequestBody TechnicianSensorDataRequest request) {

        if (request.getDeviceId() == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Device ID is required"));
        }

        boolean anyDataSubmitted = false;

        if (request.getTemperature() != null) {
            sensorDataService.saveSensorData(
                request.getDeviceId(), "TEMPERATURE",
                request.getTemperature());
            anyDataSubmitted = true;
        }

        if (request.getHumidity() != null) {
            sensorDataService.saveSensorData(
                request.getDeviceId(), "HUMIDITY",
                request.getHumidity());
            anyDataSubmitted = true;
        }

        if (request.getPowerConsumption() != null) {
            sensorDataService.saveSensorData(
                request.getDeviceId(), "POWER",
                request.getPowerConsumption());
            anyDataSubmitted = true;
        }

        if (!anyDataSubmitted) {
            return ResponseEntity.badRequest()
                .body(Map.of("message",
                    "At least one sensor value must be provided"));
        }

        return ResponseEntity.ok(
            Map.of("message",
                "Sensor data submitted successfully"));
    }

  

    @PostMapping("/iot-sensor-data")
    public ResponseEntity<Map<String, String>> submitIoTData(
            @RequestBody Map<String, Object> payload) {

        try {
            Long deviceId = Long.valueOf(payload.get("deviceId").toString());

            if (payload.get("temperature") != null) {
                sensorDataService.saveSensorData(
                    deviceId,
                    "TEMPERATURE",
                    Double.valueOf(payload.get("temperature").toString()));
            }

            if (payload.get("humidity") != null) {
                sensorDataService.saveSensorData(
                    deviceId,
                    "HUMIDITY",
                    Double.valueOf(payload.get("humidity").toString()));
            }

            if (payload.get("power") != null) {
                sensorDataService.saveSensorData(
                    deviceId,
                    "POWER",
                    Double.valueOf(payload.get("power").toString()));
            }

            return ResponseEntity.ok(
                Map.of("message", "IoT data received successfully ✅"));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Invalid IoT payload"));
        }
    }
}
