import api from "./api";

// Fetch all devices
export const fetchDevices = () => {
  return api.get("/admin/devices");
};

// Fetch all alerts
export const fetchAlerts = () => {
  return api.get("/admin/alerts");
};