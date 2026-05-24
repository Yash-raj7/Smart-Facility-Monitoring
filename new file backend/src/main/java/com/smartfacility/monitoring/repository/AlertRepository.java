package com.smartfacility.monitoring.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartfacility.monitoring.entity.Alert;
import com.smartfacility.monitoring.entity.Device;

public interface AlertRepository 
        extends JpaRepository<Alert, Long> {

	Alert findTopByDeviceAndSensorTypeOrderByTimestampDesc(Device device, String sensorType);
	Optional<Alert> findById(Long id);
	Alert findTopByDeviceOrderByTimestampDesc(Device device);
	
	List<Alert> findByDeviceAndAlertStatus(Device device, Alert.AlertStatus status);

	List<Alert> findByDeviceAndAlertStatusIn(
	    Device device,
	    List<Alert.AlertStatus> statuses
	);
}


