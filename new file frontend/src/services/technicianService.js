import api from "./api";

export const updateDeviceHealth = (deviceId, healthStatus) => {
  return api.post("/technician/device-health", {
    deviceId,
    healthStatus,
  });
};

export const submitSensorData = (payload) => {
  return api.post("/technician/sensor-data", payload);
};