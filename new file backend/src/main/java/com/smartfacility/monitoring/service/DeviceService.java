package com.smartfacility.monitoring.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.smartfacility.monitoring.entity.Device;
import com.smartfacility.monitoring.repository.DeviceRepository;

@Service
public class DeviceService {

    private final DeviceRepository deviceRepository;

    public DeviceService(DeviceRepository deviceRepository) {
        this.deviceRepository = deviceRepository;
    }

    public Device registerDevice(Device device) {
        return deviceRepository.save(device);
    }

    
    public Device updateDevice(Device device) {
        return deviceRepository.save(device);
    }

    public List<Device> getAllDevices() {
        return deviceRepository.findAll();
    }

    public Device getDeviceById(Long id) {
        return deviceRepository.findById(id).orElse(null);
    }
}