// ✅ FINAL PRODUCTION UI (VISIBILITY + SPACING + BACKGROUND FIXED)

import { useEffect, useState } from "react";
import {
  Card, CardContent, Typography, Grid, List, ListItem,
  ListItemText, Chip, Divider, TextField, Button, Switch,
  Box, Accordion, AccordionSummary, AccordionDetails
} from "@mui/material";

import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useNavigate } from "react-router-dom";
import { fetchDevices, fetchAlerts } from "../services/adminService";
import api from "../services/api";
import AlertMiniChart from "../components/AlertMiniChart";

import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

function AdminDashboard() {

  const [devices, setDevices] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [liveData, setLiveData] = useState(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);

  const selectedDevice = devices.find(d => d.id === selectedDeviceId);
  const navigate = useNavigate();

  const loadData = () => {
    fetchDevices().then(res => setDevices(res.data));
    fetchAlerts().then(res => setAlerts(res.data));
  };

  useEffect(loadData, []);

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe("/topic/sensor-data", msg => {
          setLiveData(JSON.parse(msg.body));
          loadData();
        });
      }
    });
    client.activate();
    return () => client.deactivate();
  }, []);

  const acknowledgeAlert = id => {
    api.put(`/admin/alerts/${id}/acknowledge`).then(loadData);
  };

  const toggleDevice = id => {
    api.put(`/admin/devices/${id}/toggle`).then(res => {
      setDevices(prev => prev.map(d => d.id === id ? res.data : d));
    });
  };

  const filtered = selectedDeviceId
    ? alerts.filter(a => a.device.id === selectedDeviceId)
    : alerts;

  const activeAlerts = filtered.filter(a =>
    ["CRITICAL", "WARNING"].includes(a.severity) &&
    a.alertStatus === "ACTIVE"
  );

  const pendingAlerts = filtered.filter(a =>
    ["CRITICAL", "WARNING"].includes(a.severity) &&
    a.alertStatus === "ACKNOWLEDGED"
  );

  const sortedAlerts = [...activeAlerts].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );

  const getUnit = t =>
    t === "TEMPERATURE" ? "°C" :
    t === "HUMIDITY" ? "%" :
    t === "POWER" ? " W" : "";

  return (
  
<Box
  sx={{
    minHeight: "100vh",
    backgroundColor: "#184563",   
    color: "#ffffff",
    py: 4,
    px: 3
  }}
>


      <Box sx={{ maxWidth: 1300, mx: "auto" }}>

        <Typography variant="h4" sx={{ mb: 4 }}>
          Admin Dashboard (Live)
        </Typography>

        <Grid container spacing={4}>

          
          <Grid item xs={12} md={4}>
            <Card sx={{
              
              backdropFilter: "blur(16px)",
              borderRadius: 3,
              
background: "linear-gradient(135deg, rgba(10,25,47,0.9), rgba(15,76,117,0.7))",
border: "1px solid rgba(33,203,243,0.25)",
boxShadow: "0 10px 40px rgba(0,0,0,0.8)",

              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 12px 40px rgba(0,0,0,0.7)"
            }}>
              <CardContent sx={{ p: 3 }}>

                <Typography variant="h6" sx={{ mb: 2, color: "#ffffff" }}>
                  Devices
                </Typography>

                <List>
                  {devices.map(device => (
                    <Accordion
                      key={device.id}
                      onClick={() =>
                        setSelectedDeviceId(prev =>
                          prev === device.id ? null : device.id
                        )
                      }
                      sx={{
                        mb: 2,
                        borderRadius: 2,
                        background:
                          device.id === selectedDeviceId
                           ? "linear-gradient(135deg,#0f4c75,#21cbf3)"
                            : "rgba(255,255,255,0.08)",
                        transition: "0.3s",
                        
boxShadow:
  device.id === selectedDeviceId
    ? "0 0 25px rgba(33,203,243,0.7)"
    : "none",

                        "&:hover": {
                          transform: "scale(1.03)"
                        }
                      }}
                    >
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>

                        <Box>
                          <Typography fontWeight="bold">
                            {device.deviceName}
                          </Typography>
                          <Typography sx={{ opacity: 0.75 }}>
                            {device.facility}
                          </Typography>
                        </Box>

                        <Chip
                          label={device.healthStatus}
                          color={
                            device.healthStatus === "CRITICAL"
                              ? "error"
                              : device.healthStatus === "WARNING"
                              ? "warning"
                              : "success"
                          }
                          sx={{ ml: 2 }}
                        />

                      </AccordionSummary>

                      <AccordionDetails>
                        <Box display="flex" justifyContent="space-between">

                          <Chip
                            label={device.active ? "ACTIVE" : "INACTIVE"}
                            sx={{
                              fontWeight: "bold",
                              color: "#fff",
                              background: device.active
                                ? "linear-gradient(90deg,#00e676,#00c853)"
                                : "linear-gradient(90deg,#757575,#424242)"
                            }}
                          />

                          <Switch
                            checked={device.active}
                            onChange={() => toggleDevice(device.id)}
                          />

                        </Box>
                      </AccordionDetails>

                    </Accordion>
                  ))}
                </List>

              </CardContent>
            </Card>
          </Grid>

          
          <Grid item xs={12} md={8}>
            <Card sx={{
              background: "rgba(10,25,47,0.55)",
              backdropFilter: "blur(16px)",
              borderRadius: 3,
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 12px 40px rgba(0,0,0,0.7)"
            }}>
              <CardContent sx={{ px: 3, py: 3 }}>

                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: "#ffffff" }}>
                    {selectedDevice
                      ? `Alerts for ${selectedDevice.deviceName}`
                      : "Alerts"}
                  </Typography>

                  <Button
  sx={{
    color: "#21cbf3",
    fontWeight: 500,
    "&:hover": {
      textDecoration: "underline"
    }
  }}
  onClick={() => navigate("/admin/sensors")}  
>
  VIEW SENSOR READINGS
</Button>
                </Box>

                
                <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
                  <Chip label={`Critical: ${activeAlerts.filter(a=>a.severity==="CRITICAL").length}`} color="error"/>
                  <Chip label={`Warning: ${activeAlerts.filter(a=>a.severity==="WARNING").length}`} color="warning"/>
                  <Chip label={`Pending: ${pendingAlerts.length}`} color="info"/>
                </Box>

                
                <TextField
                  fullWidth
                  placeholder="Search alerts..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  sx={{
                    mb: 4,
                    input: { color: "#fff" },
                    "& fieldset": { borderColor: "#21cbf3" }
                  }}
                />

               
                <Typography sx={{ mb: 1, fontWeight: 600, color: "#ffffff" }}>
                  🚨 Active Alerts
                </Typography>

                <Box sx={{ mb: 3 }}>
                  {sortedAlerts.length === 0 ? (
                    <Typography sx={{ opacity: 0.7, color: "#ffffff" }}>
                      No active alerts
                    </Typography>
                  ) : (
                    sortedAlerts.map(alert => (
                      <Box key={alert.id} sx={{
                        mb: 2,
                        p: 2,
                        borderRadius: 2,
                        background: "rgba(255,255,255,0.08)"
                      }}>

                        <Typography sx={{color: "#ffffff"}} fontWeight="bold">
                          {alert.device.deviceName}
                        </Typography>

                        <Typography sx={{ mb: 1, color: "#ffffff"}}>
                          {alert.sensorType} — {alert.actualValue}{getUnit(alert.sensorType)}
                        </Typography>

                        <Typography sx={{ mb: 1, color: "#ffffff"}}>
                          {alert.message}
                        </Typography>

                        <Button size="small" onClick={()=>acknowledgeAlert(alert.id)}>
                          Acknowledge
                        </Button>

                        <AlertMiniChart
                          sensorType={alert.sensorType}
                          liveData={liveData}
                          initialValue={alert.actualValue}
                        />

                      </Box>
                    ))
                  )}
                </Box>

                <Divider sx={{ my: 3, opacity: 0.3 }} />

                
              <Typography sx={{ mb: 1, fontWeight: 600, color: "#ffffff" }}>
  🛠 Pending Resolution
</Typography>

{pendingAlerts.length === 0 ? (
  <Typography sx={{ color: "rgba(255,255,255,0.7)" }}>
    No pending alerts
  </Typography>
) : (
  <List>
    {pendingAlerts.map(alert => (
     <ListItem
  key={alert.id}
  sx={{
    color: "#ffffff",            
    display: "flex",
    justifyContent: "space-between"
  }}
>

  <ListItemText
    primary={alert.device.deviceName}
    primaryTypographyProps={{
      sx: {
        color: "#ffffff",
        fontWeight: 500         
      }
    }}
  />

  <Chip
    label={alert.severity}
    color="error"
  />

</ListItem>
    ))}
  </List>
)}

              </CardContent>
            </Card>
          </Grid>

        </Grid>
      </Box>
    </Box>
  );
}

export default AdminDashboard;
