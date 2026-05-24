package com.smartfacility.monitoring.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartfacility.monitoring.entity.Device;

public interface DeviceRepository extends JpaRepository<Device, Long> {
	
	Device findByDeviceName(String deviceName);
}
