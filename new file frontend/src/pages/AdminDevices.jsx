import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  Chip,
  Switch,
  Box
} from "@mui/material";
import api from "../services/api";
import { fetchDevices } from "../services/adminService";

function AdminDevices() {
  const [devices, setDevices] = useState([]);
  const [newDevice, setNewDevice] = useState({
    deviceName: "",
    facility: "",
    floor: "",
    room: ""
  });

  useEffect(() => {
    loadDevices();
  }, []);

  const loadDevices = () => {
    fetchDevices()
      .then((res) => setDevices(res.data))
      .catch(console.error);
  };

  const handleChange = (e) => {
    setNewDevice({ ...newDevice, [e.target.name]: e.target.value });
  };

  const registerDevice = () => {
    if (!newDevice.deviceName || !newDevice.facility) {
      alert("Device name and facility are required");
      return;
    }

    api.post("/admin/devices", {
      ...newDevice,
      active: true,
      healthStatus: "OK"
    })
      .then(() => {
        setNewDevice({ deviceName: "", facility: "", floor: "", room: "" });
        loadDevices();
      })
      .catch(() => alert("Failed to register device"));
  };

  const toggleDevice = (deviceId) => {
    api.put(`/admin/devices/${deviceId}/toggle`)
      .then((res) => {
        setDevices((prev) =>
          prev.map((d) => (d.id === deviceId ? res.data : d))
        );
      });
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg,#021429,#0a2540,#0f4c75)",
        px: 4,
        py: 4,
        color: "#fff"
      }}
    >
      <Typography variant="h4" sx={{ mb: 4 }}>
        Device Management
      </Typography>

      {/* ✅ REGISTER SECTION */}
      <Card
        sx={{
          mb: 4,
          p: 2,
          background:
            "linear-gradient(135deg, rgba(10,25,47,0.95), rgba(15,76,117,0.6))",
          borderRadius: 3,
          border: "1px solid rgba(33,203,243,0.25)",
          boxShadow: "0 10px 40px rgba(0,0,0,0.8)"
        }}
      >
        <CardContent>
          <Typography variant="h6" sx={{ mb: 3, color: '#ffffff' }}>
            Register New Device
          </Typography>

          <Grid container spacing={2} alignItems="center">
            {["deviceName", "facility", "floor", "room"].map((field) => (
              <Grid item xs={12} md={2.5} key={field}>
                <TextField
                  label={field.charAt(0).toUpperCase() + field.slice(1)}
                  name={field}
                  value={newDevice[field]}
                  onChange={handleChange}
                  fullWidth
                  variant="outlined"
                  sx={{
                    input: { color: "#fff" },
                    label: { color: "rgba(255,255,255,0.6)" },
                    "& .MuiOutlinedInput-root": {
                      background: "rgba(255,255,255,0.05)",
                      "& fieldset": { borderColor: "#21cbf3" },
                      "&:hover fieldset": { borderColor: "#21cbf3" },
                      "&.Mui-focused fieldset": {
                        borderColor: "#21cbf3",
                        boxShadow: "0 0 10px #21cbf3"
                      }
                    }
                  }}
                />
              </Grid>
            ))}

            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                onClick={registerDevice}
                sx={{
                  height: 56,
                  fontWeight: "bold",
                  color: "#fff",
                  background:
                    "linear-gradient(90deg,#0f4c75,#21cbf3)",
                  boxShadow: "0 0 12px rgba(33,203,243,0.6)",
                  "&:hover": {
                    transform: "scale(1.05)",
                    boxShadow: "0 0 20px rgba(33,203,243,1)"
                  }
                }}
              >
                REGISTER
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* ✅ DEVICE CARDS */}
      <Typography variant="h6" sx={{ mb: 2 }}>
        Registered Devices
      </Typography>

      <Grid container spacing={3}>
        {devices.map((device) => (
          <Grid item xs={12} md={6} key={device.id}>
            <Card
              sx={{
                p: 2,
                background:
                  "linear-gradient(135deg, rgba(10,25,47,0.95), rgba(15,76,117,0.6))",
                borderRadius: 3,
                border: "1px solid rgba(33,203,243,0.25)",
                boxShadow: "0 8px 30px rgba(0,0,0,0.7)",
                transition: "0.3s",
                "&:hover": {
                  transform: "scale(1.03)",
                  boxShadow: "0 0 25px rgba(33,203,243,0.7)"
                }
              }}
            >
              <CardContent>
                <Typography fontWeight="bold" sx={{ fontSize: 18, color: '#ffffff' }}>
                  {device.deviceName}
                </Typography>

                <Typography sx={{ opacity: 0.7, mb: 1 , color: '#ffffff'}}>
                  {device.facility}
                </Typography>

                {/* STATUS */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 , color: '#ffffff'}}>
                  <Typography sx={{ opacity: 0.7 }}>Status:</Typography>

                  <Chip
                    label={device.active ? "ACTIVE" : "INACTIVE"}
                    sx={{
                      color: "#fff",
                      fontWeight: "bold",
                      background: device.active
                        ? "linear-gradient(90deg,#00e676,#00c853)"
                        : "rgba(255,255,255,0.2)",
                      boxShadow: device.active
                        ? "0 0 10px rgba(0,255,150,0.6)"
                        : "none"
                    }}
                  />

                  <Switch
                    checked={device.active}
                    onChange={() => toggleDevice(device.id)}
                    sx={{
                      ml: "auto",
                      "& .MuiSwitch-switchBase.Mui-checked": {
                        color: "#21cbf3"
                      },
                      "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                        backgroundColor: "#21cbf3"
                      }
                    }}
                  />
                </Box>

                {/* HEALTH */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: '#ffffff' }}>
                  <Typography sx={{ opacity: 0.7 }}>Health:</Typography>

                  <Chip
                    label={device.healthStatus}
                    sx={{
                      color: "#fff",
                      fontWeight: "bold",
                      background:
                        device.healthStatus === "CRITICAL"
                          ? "linear-gradient(90deg,#ff1744,#d50000)"
                          : device.healthStatus === "WARNING"
                          ? "linear-gradient(90deg,#ff9800,#ff5722)"
                          : "linear-gradient(90deg,#00e676,#4caf50)"
                    }}
                  />
                </Box>

              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default AdminDevices;