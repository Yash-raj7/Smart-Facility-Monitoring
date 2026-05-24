import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
  Chip,
  Box
} from "@mui/material";

import { fetchAlerts } from "../services/adminService";

function AdminAlertHistory() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    fetchAlerts()
      .then((res) => setAlerts(res.data))
      .catch(console.error);
  }, []);

  const resolvedAlerts = alerts.filter(
    (a) => a.alertStatus === "RESOLVED"
  );

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Resolved Alerts History
      </Typography>

      {resolvedAlerts.length === 0 ? (
        <Typography>No resolved alerts</Typography>
      ) : (
        <List>
          {resolvedAlerts.map((alert, index) => (
            <Box key={alert.id}>
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <ListItem>
                    <ListItemText
                      primary={`${alert.device.deviceName} · ${alert.device.facility}`}
                      secondary={
                        <>
                          <Typography>
                            {alert.sensorType} — {alert.actualValue}
                          </Typography>
                          <Typography>
                            {alert.message}
                          </Typography>
                          <Typography variant="caption">
                            Resolved at:{" "}
                            {new Date(alert.timestamp).toLocaleString()}
                          </Typography>
                        </>
                      }
                    />
                    <Chip label="RESOLVED" color="success" />
                  </ListItem>
                </CardContent>
              </Card>

              {index < resolvedAlerts.length - 1 && <Divider />}
            </Box>
          ))}
        </List>
      )}
    </>
  );
}

export default AdminAlertHistory;