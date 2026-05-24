import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  Divider,
  Box,
  Stack
} from "@mui/material";

import {
  DeviceThermostat,
  Opacity,
  Bolt
} from "@mui/icons-material";

import { fetchDevices, fetchAlerts } from "../services/adminService";
import { submitSensorData } from "../services/technicianService";

function TechnicianDashboard() {

  const [devices, setDevices] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [sensorInputs, setSensorInputs] = useState({});
  const [errors, setErrors] = useState({});

  // ✅ STEP 1: TRACK EXPANDED CARD
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchDevices().then(res => setDevices(res.data)).catch(console.error);
    fetchAlerts().then(res => setAlerts(res.data)).catch(console.error);
  }, []);

  const getPendingAlertCount = (deviceId) =>
    alerts.filter(a => a.device?.id === deviceId && a.alertStatus !== "RESOLVED").length;

  const getPriority = (device) =>
    device.healthStatus === "CRITICAL" ? 1 :
    device.healthStatus === "WARNING" ? 2 : 3;

  const sortedDevices = [...devices].sort((a, b) => getPriority(a) - getPriority(b));

  const getStatusMessage = (deviceId) => {
    const deviceAlerts = alerts.filter(a => a.device?.id === deviceId);

    if (deviceAlerts.length === 0) return "✅ Healthy";
    if (deviceAlerts.some(a => a.alertStatus === "ACKNOWLEDGED")) return "🔧 Ready for resolution";
    if (deviceAlerts.some(a => a.alertStatus === "ACTIVE")) return "⏳ Waiting for admin acknowledgment";

    return "✅ Healthy";
  };

  // ✅ INPUT HANDLER
  const handleSensorInput = (deviceId, field, value) => {
    setSensorInputs(prev => ({
      ...prev,
      [deviceId]: {
        ...prev[deviceId],
        [field]: value === "" ? null : Number(value)
      }
    }));

    setErrors(prev => ({
      ...prev,
      [deviceId]: {
        ...prev[deviceId],
        [field]: ""
      }
    }));
  };

  const validateInputs = (deviceId, data) => {
    let newErrors = {};

    if (data.temperature > 50) newErrors.temperature = "Max 50°C";
    if (data.humidity > 100) newErrors.humidity = "Max 100%";
    if (data.powerConsumption > 500) newErrors.powerConsumption = "Max 500";

    if (Object.keys(newErrors).length > 0) {
      setErrors(prev => ({ ...prev, [deviceId]: newErrors }));
      return false;
    }
    return true;
  };

  const submitSensors = (deviceId) => {
    const data = sensorInputs[deviceId];
    if (!data) return alert("Enter at least one value");
    if (!validateInputs(deviceId, data)) return alert("⚠ Fix errors");

    submitSensorData({
      deviceId,
      temperature: data.temperature ?? null,
      humidity: data.humidity ?? null,
      powerConsumption: data.powerConsumption ?? null
    })
      .then(() => alert("✅ Submitted"))
      .catch(() => alert("⚠ Failed"));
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
        Technician Dashboard
      </Typography>

      <Grid container spacing={3}>

        {sortedDevices.map(device => {

          const deviceErrors = errors[device.id] || {};
          const isInactive = !device.active;
          const pendingCount = getPendingAlertCount(device.id);
          const disableInput = isInactive || pendingCount > 0;

          const isExpanded = expandedId === device.id;

          // ✅ STEP 2: TOGGLE FUNCTION
          const toggleExpand = () => {
            setExpandedId(prev =>
              prev === device.id ? null : device.id
            );
          };

          const borderColor =
            device.healthStatus === "CRITICAL"
              ? "rgba(255,0,0,0.7)"
              : device.healthStatus === "WARNING"
                ? "rgba(255,165,0,0.7)"
                : "rgba(0,255,100,0.7)";

          return (
            <Grid item xs={12} sm={6} md={4} key={device.id}>

              {/* ✅ STEP 3: CLICKABLE CARD */}
              <Card
                onClick={toggleExpand}
                sx={{
                  cursor: "pointer",
                  color: "#ffffff",
                  borderRadius: 3,
                  background:
                    "linear-gradient(135deg, rgba(10,25,47,0.9), rgba(15,76,117,0.6))",
                  border: `2px solid ${borderColor}`,
                  boxShadow: `0 0 20px ${borderColor}`,
                  transition: "0.3s",
                  "&:hover": {
                    transform: "scale(1.02)"
                  },
                  opacity: isInactive ? 0.5 : 1
                }}
              >

                <CardContent>

                  {/* ✅ ALWAYS VISIBLE */}
                  <Typography variant="h6">
                    {device.deviceName}
                  </Typography>

                  <Typography>{device.facility}</Typography>

                  <Typography sx={{ mt: 1 }}>
                    Current Health: <strong>{device.healthStatus}</strong>
                  </Typography>

                  {pendingCount > 0 && (
                    <Typography sx={{ color: "#ff5252" }}>
                      Pending Alerts: {pendingCount}
                    </Typography>
                  )}

                  <Typography sx={{ mt: 1 }}>
                    {getStatusMessage(device.id)}
                  </Typography>

                  {/* ✅ STEP 4: EXPAND CONTENT */}
                  {isExpanded && (
                    <>
                      <Divider sx={{ my: 2 }} />

                      <Typography variant="subtitle1">
                        Submit Sensor Data
                      </Typography>

                      <Stack spacing={2}>

                        <TextField
                          label="Temperature"
                          type="number"
                          fullWidth
                          disabled={disableInput}
                          error={!!deviceErrors.temperature}
                          helperText={deviceErrors.temperature}
                          onChange={(e) =>
                            handleSensorInput(device.id, "temperature", e.target.value)
                          }
                          onClick={(e) => e.stopPropagation()}   // ✅ prevent collapse
                        />

                        <TextField
                          label="Humidity"
                          type="number"
                          fullWidth
                          disabled={disableInput}
                          error={!!deviceErrors.humidity}
                          helperText={deviceErrors.humidity}
                          onChange={(e) =>
                            handleSensorInput(device.id, "humidity", e.target.value)
                          }
                          onClick={(e) => e.stopPropagation()}
                        />

                        <TextField
                          label="Power"
                          type="number"
                          fullWidth
                          disabled={disableInput}
                          error={!!deviceErrors.powerConsumption}
                          helperText={deviceErrors.powerConsumption}
                          onChange={(e) =>
                            handleSensorInput(device.id, "powerConsumption", e.target.value)
                          }
                          onClick={(e) => e.stopPropagation()}
                        />

                        <Button
                          fullWidth
                          variant="contained"
                          disabled={disableInput}
                          onClick={(e) => {
                            e.stopPropagation();
                            submitSensors(device.id);
                          }}
                        >
                          Submit Sensor Data
                        </Button>

                      </Stack>
                    </>
                  )}

                </CardContent>
              </Card>
            </Grid>
          );
        })}

      </Grid>
    </Box>
  );
}

export default TechnicianDashboard;