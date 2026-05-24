import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  Chip,
  Divider,
  Button,
  Box
} from "@mui/material";
import { fetchAlerts } from "../services/adminService";
import { updateDeviceHealth } from "../services/technicianService";

function TechnicianAlerts() {
  const [alerts, setAlerts] = useState([]);

  const loadAlerts = () => {
    fetchAlerts()
      .then((res) => setAlerts(res.data))
      .catch(console.error);
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const acknowledgedAlerts = alerts.filter(
    (a) =>
      (a.severity === "CRITICAL" || a.severity === "WARNING") &&
      a.alertStatus === "ACKNOWLEDGED"
  );

  const resolveAlert = (deviceId) => {
    if (!deviceId) return alert("Invalid device");

    updateDeviceHealth(deviceId, "OK")
      .then(() => {
        alert("✅ Alert resolved & health restored");
        loadAlerts();
      })
      .catch((err) => {
        alert(err?.response?.data?.message || "Failed to resolve alert");
      });
  };

  const renderSeverityChip = (severity) => {
    if (severity === "CRITICAL") {
      return (
        <Chip
          label="CRITICAL"
          sx={{
            background: "#ff1744",
            color: "#fff",
            fontWeight: "bold"
          }}
        />
      );
    }
    if (severity === "WARNING") {
      return (
        <Chip
          label="WARNING"
          sx={{
            background: "#ff9800",
            color: "#fff",
            fontWeight: "bold"
          }}
        />
      );
    }
    return null;
  };

  const getUnit = (sensorType) => {
    if (sensorType === "TEMPERATURE") return "°C";
    if (sensorType === "HUMIDITY") return "%";
    if (sensorType === "POWER") return " W";
    return "";
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg,#021429,#0a2540,#0f4c75)",
        px: 4,
        py: 4,
        color: "#ffffff"
      }}
    >
      <Typography variant="h4" sx={{ mb: 4 }}>
        Technician Alerts (Acknowledged)
      </Typography>

      {acknowledgedAlerts.length === 0 ? (
        <Typography>No alerts to resolve</Typography>
      ) : (
        <List>
          {acknowledgedAlerts.map((alert, index) => {
            const device = alert.device || {};

            return (
              <Box key={alert.id}>
                <Card
                  sx={{
                    mb: 3,
                    borderRadius: 3,
                    background:
                      "linear-gradient(135deg, rgba(10,25,47,0.9), rgba(15,76,117,0.6))",
                    color: "#ffffff",
                    border: "1px solid rgba(255,255,255,0.1)",
                    boxShadow: "0 8px 25px rgba(0,0,0,0.7)"
                  }}
                >
                  <CardContent>
                    <ListItem>
                      <ListItemText
                        primary={
                          <>
                            <Typography variant="subtitle2">
                              {device.deviceName || "Unknown Device"} ·{" "}
                              {device.facility || "N/A"}
                            </Typography>

                            <Typography variant="h6" fontWeight="bold">
                              {alert.sensorType} — {alert.actualValue}
                              {getUnit(alert.sensorType)}
                            </Typography>
                          </>
                        }
                        secondary={
                          <>
                            <Typography sx={{ color: "rgba(255,255,255,0.8)" }}>
                              {alert.message}
                            </Typography>

                            <Typography sx={{ color: "rgba(255,255,255,0.6)" }}>
                              Status: {alert.alertStatus}
                            </Typography>
                          </>
                        }
                      />

                      {renderSeverityChip(alert.severity)}
                    </ListItem>

                    <Box sx={{ mt: 2 }}>
                      <Button
                        variant="contained"
                        disabled={!device.id}
                        onClick={() => resolveAlert(device.id)}
                        sx={{
                          background: "linear-gradient(90deg,#00c853,#66bb6a)",
                          color: "#fff",
                          fontWeight: "bold",
                          "&:hover": {
                            boxShadow: "0 0 15px rgba(0,255,100,0.7)"
                          }
                        }}
                      >
                        Resolve (Set Health OK)
                      </Button>
                    </Box>
                  </CardContent>
                </Card>

                {index < acknowledgedAlerts.length - 1 && (
                  <Divider sx={{ opacity: 0.2, borderColor: "#fff" }} />
                )}
              </Box>
            );
          })}
        </List>
      )}
    </Box>
  );
}

export default TechnicianAlerts;

