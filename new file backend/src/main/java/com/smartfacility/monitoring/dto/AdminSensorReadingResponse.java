package com.smartfacility.monitoring.dto;

public class AdminSensorReadingResponse {

    private String deviceName;
    private String facility;
    private String sensorType;
    private Double value;
    private String timestamp;
    private String alertSeverity;

    public AdminSensorReadingResponse(
            String deviceName,
            String facility,
            String sensorType,
            Double value,
            String timestamp,
            String alertSeverity) {

        this.deviceName = deviceName;
        this.facility = facility;
        this.sensorType = sensorType;
        this.value = value;
        this.timestamp = timestamp;
        this.alertSeverity = alertSeverity;
    }

    public String getDeviceName() { return deviceName; }
    public String getFacility() { return facility; }
    public String getSensorType() { return sensorType; }
    public Double getValue() { return value; }
    public String getTimestamp() { return timestamp; }
    public String getAlertSeverity() { return alertSeverity; }
}
