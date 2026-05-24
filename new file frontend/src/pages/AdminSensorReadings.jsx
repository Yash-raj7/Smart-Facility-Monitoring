import { useEffect, useState } from "react";
import { Card, CardContent, Typography, Box, Chip } from "@mui/material";
import api from "../services/api";

function AdminSensorReadings() {
  const [readings, setReadings] = useState([]);

  useEffect(() => {
    api.get("/admin/sensor-readings")
      .then((res) => setReadings(res.data))
      .catch(() => alert("Failed to load sensor readings"));
  }, []);

  const getValueWithUnit = (sensorType, value) => {
    if (sensorType === "TEMPERATURE") return `${value} °C`;
    if (sensorType === "HUMIDITY") return `${value} %`;
    if (sensorType === "POWER") return `${value} W`;
    return value;
  };

  const getIcon = (type) => {
    if (type === "POWER") return "⚡";
    if (type === "HUMIDITY") return "💧";
    if (type === "TEMPERATURE") return "🌡️";
    return "";
  };

  const renderSeverityChip = (severity) => {
    if (severity === "CRITICAL") {
      return (
        <Chip
          label="CRITICAL"
          sx={{
            background: "linear-gradient(90deg,#ff1744,#d50000)",
            color: "#fff",
            fontWeight: "bold",
            boxShadow: "0 0 12px rgba(255,0,0,0.7)",
          }}
        />
      );
    }
    if (severity === "WARNING") {
      return (
        <Chip
          label="WARNING"
          sx={{
            background: "linear-gradient(90deg,#ff9800,#ff5722)",
            color: "#fff",
            fontWeight: "bold",
            boxShadow: "0 0 10px rgba(255,140,0,0.6)",
          }}
        />
      );
    }
    return (
      <Chip
        label="OK"
        sx={{
          background: "linear-gradient(90deg,#00e676,#4caf50)",
          color: "#fff",
          fontWeight: "bold",
        }}
      />
    );
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg,#021429,#0a2540,#0f4c75)",
        px: 4,
        py: 4,
        color: "#ffffff",
      }}
    >
      <Card
        sx={{
          p: 3,
          background:
            "linear-gradient(135deg, rgba(10,25,47,0.9), rgba(15,76,117,0.6))",
          borderRadius: 3,
          border: "1px solid rgba(33,203,243,0.2)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 10px 40px rgba(0,0,0,0.8)",
        }}
      >
        <CardContent>
          <Typography variant="h5" sx={{ mb: 3, color: "#fff" }}>
            Sensor Readings
          </Typography>

          {/* HEADER */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "2fr 2fr 2fr 2fr 3fr 1fr",
              mb: 2,
              px: 2,
              py: 1,
              borderBottom: "1px solid rgba(255,255,255,0.1)",
              fontWeight: 600,
              color: "#ffffff"
            }}
          >
            <Typography>Device</Typography>
            <Typography>Facility</Typography>
            <Typography>Sensor Type</Typography>
            <Typography>Value</Typography>
            <Typography>Timestamp</Typography>
            <Typography>Alert</Typography>
          </Box>

          {/* ROWS */}
          {readings.length === 0 ? (
            <Typography sx={{ color: "#ffffff" }}>
              No sensor readings available
            </Typography>
          ) : (
            readings.map((row, index) => (
              <Box
                key={index}
                sx={{
                  display: "grid",
                  gridTemplateColumns: "2fr 2fr 2fr 2fr 3fr 1fr",
                  mb: 1,
                  p: 2,
                  borderRadius: 2,
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  alignItems: "center",
                  transition: "0.3s",
                  "&:hover": {
                    transform: "scale(1.01)",
                    boxShadow: "0 0 15px rgba(33,203,243,0.5)",
                  },
                }}
              >
                <Typography sx={{ color: "rgba(255,255,255,0.7)" }}>{row.deviceName}</Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.7)" }}>
                  {row.facility}
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "#ffffff" }}>
                  <Typography>{getIcon(row.sensorType)}</Typography>
                  <Typography>{row.sensorType}</Typography>
                </Box>
                <Typography sx={{ color: "rgba(255,255,255,0.7)" }}>{getValueWithUnit(row.sensorType, row.value)}</Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.7)" }}>
                  {new Date(row.timestamp).toLocaleString()}
                </Typography>
                {renderSeverityChip(row.alertSeverity)}
              </Box>
            ))
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

export default AdminSensorReadings;