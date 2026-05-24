package com.smartfacility.monitoring.service;

import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import com.smartfacility.monitoring.entity.Device;
import com.smartfacility.monitoring.entity.SensorData;
import com.smartfacility.monitoring.repository.DeviceRepository;
import com.smartfacility.monitoring.repository.SensorDataRepository;

@Service
public class SensorDataService {

    private final SensorDataRepository sensorDataRepository;
    private final DeviceRepository deviceRepository;
    private final AlertService alertService;
    private final SimpMessagingTemplate messagingTemplate; 

    public SensorDataService(SensorDataRepository sensorDataRepository,
                             DeviceRepository deviceRepository,
                             AlertService alertService,
                             SimpMessagingTemplate messagingTemplate) { 
        this.sensorDataRepository = sensorDataRepository;
        this.deviceRepository = deviceRepository;
        this.alertService = alertService;
        this.messagingTemplate = messagingTemplate;
    }

    
    private void validateSensorValue(String sensorType, Double value) {

        if (value == null) return;

        switch (sensorType.toUpperCase()) {

            case "TEMPERATURE":
                if (value > 50)
                    throw new RuntimeException("Temperature cannot exceed 50°C");
                break;

            case "HUMIDITY":
                if (value > 100)
                    throw new RuntimeException("Humidity cannot exceed 100%");
                break;

            case "POWER":
            case "POWERCONSUMPTION":
                if (value > 500)
                    throw new RuntimeException("Power consumption cannot exceed 500W");
                break;
        }
    }

    
    public void saveSensorData(Long deviceId, String sensorType, Double value) {

        Device device = deviceRepository.findById(deviceId).orElse(null);
        if (device == null) {
            throw new RuntimeException("Device not found");
        }

        if (!device.isActive()) {
            throw new RuntimeException("Device is inactive");
        }

        validateSensorValue(sensorType, value);

        SensorData data = new SensorData();
        data.setDevice(device);
        data.setSensorType(sensorType);
        data.setValue(value);
        data.setTimestamp(LocalDateTime.now());

        sensorDataRepository.save(data);

       
        alertService.checkAndGenerateAlert(device, sensorType, value);

     
     Object payload = Map.of(
         "deviceId", deviceId,
         "deviceName", device.getDeviceName(),
         "sensorType", sensorType,
         "value", value,
         "timestamp", data.getTimestamp().toString()
     );

     messagingTemplate.convertAndSend("/topic/sensor-data", payload);

} 
    }