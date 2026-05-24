package com.smartfacility.monitoring.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smartfacility.monitoring.dto.AdminSensorReadingResponse;
import com.smartfacility.monitoring.dto.DeviceRequest;
import com.smartfacility.monitoring.entity.Alert;
import com.smartfacility.monitoring.entity.Device;
import com.smartfacility.monitoring.entity.SensorData;
import com.smartfacility.monitoring.repository.AlertRepository;
import com.smartfacility.monitoring.repository.SensorDataRepository;
import com.smartfacility.monitoring.service.AlertService;
import com.smartfacility.monitoring.service.DeviceService;
import com.smartfacility.monitoring.service.ThresholdService;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final DeviceService deviceService;
    private final SensorDataRepository sensorDataRepository;
    private final AlertRepository alertRepository;
    private final AlertService alertService;
    private final ThresholdService thresholdService;

    public AdminController(DeviceService deviceService,
                           ThresholdService thresholdService,
                           AlertService alertService,
                           SensorDataRepository sensorDataRepository,
                           AlertRepository alertRepository) {

        this.deviceService = deviceService;
        this.thresholdService = thresholdService;
        this.alertService = alertService;
        this.sensorDataRepository = sensorDataRepository;
        this.alertRepository = alertRepository;
    }

    
    @PostMapping("/devices")
    public ResponseEntity<Device> createDevice(@RequestBody DeviceRequest request) {

        Device device = new Device();
        device.setDeviceName(request.getDeviceName());
        device.setFacility(request.getFacility());
        device.setFloor(request.getFloor());
        device.setRoom(request.getRoom());
        device.setActive(true);
        device.setHealthStatus("OK");

        Device savedDevice = deviceService.registerDevice(device);
        return ResponseEntity.ok(savedDevice);
    }

    @GetMapping("/devices")
    public ResponseEntity<List<Device>> getAllDevices() {
        return ResponseEntity.ok(deviceService.getAllDevices());
    }

    @PutMapping("/devices/{id}/toggle")
    public ResponseEntity<Device> toggleDevice(@PathVariable Long id) {

        Device device = deviceService.getDeviceById(id);
        if (device == null) {
            return ResponseEntity.badRequest().build();
        }

        device.setActive(!device.isActive());

        Device updated = deviceService.updateDevice(device);

        return ResponseEntity.ok(updated);
    }

    @GetMapping("/sensor-readings")
    public ResponseEntity<List<AdminSensorReadingResponse>> getAllSensorReadings() {

        List<SensorData> dataList =
            sensorDataRepository.findAll()
                .stream()
                .sorted((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()))
                .collect(Collectors.toList());

        List<AdminSensorReadingResponse> response =
            dataList.stream()
                .map(data -> {

                    Alert latestAlert =
                        alertRepository
                            .findTopByDeviceAndSensorTypeOrderByTimestampDesc(
                                data.getDevice(),
                                data.getSensorType()
                            );

                    String severity = "OK";

                    if (latestAlert != null &&
                        latestAlert.getTimestamp()
                            .isAfter(data.getTimestamp().minusSeconds(5))) {

                        severity = latestAlert.getSeverity();
                    }

                    return new AdminSensorReadingResponse(
                        data.getDevice().getDeviceName(),
                        data.getDevice().getFacility(),
                        data.getSensorType(),
                        data.getValue(),
                        data.getTimestamp().toString(),
                        severity
                    );
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    //Acknowledge alert
    @PutMapping("/alerts/{id}/acknowledge")
    public Alert acknowledgeAlert(@PathVariable Long id) {
        return alertService.acknowledgeAlert(id);
    }
}
