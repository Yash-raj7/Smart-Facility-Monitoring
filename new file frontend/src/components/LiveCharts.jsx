import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { Card, CardContent, Typography, Box, Button } from "@mui/material";

function LiveCharts({ socketData }) {

  const [data, setData] = useState([]);
  const [range, setRange] = useState("1h"); // 1h | 24h

  // ✅ Add new live data point
  useEffect(() => {
    if (!socketData) return;

    setData(prev => {
      const newData = [
        ...prev,
        {
          time: new Date(socketData.timestamp).toLocaleTimeString(),
          temperature: socketData.sensorType === "TEMPERATURE"
            ? socketData.value
            : prev.at(-1)?.temperature ?? null,
          humidity: socketData.sensorType === "HUMIDITY"
            ? socketData.value
            : prev.at(-1)?.humidity ?? null,
          power: socketData.sensorType === "POWER"
            ? socketData.value
            : prev.at(-1)?.power ?? null
        }
      ];

      // ✅ Trim data (performance)
      return range === "1h"
        ? newData.slice(-60)
        : newData.slice(-1440);
    });
  }, [socketData, range]);

  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>

        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
          <Typography variant="h6">📊 Live Sensor Charts</Typography>

          <Box>
            <Button
              size="small"
              variant={range === "1h" ? "contained" : "outlined"}
              onClick={() => setRange("1h")}
            >
              Last 1 Hour
            </Button>
            <Button
              size="small"
              sx={{ ml: 1 }}
              variant={range === "24h" ? "contained" : "outlined"}
              onClick={() => setRange("24h")}
            >
              Last 24 Hours
            </Button>
          </Box>
        </Box>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="temperature" stroke="#ff0000" />
            <Line type="monotone" dataKey="humidity" stroke="#2196f3" />
            <Line type="monotone" dataKey="power" stroke="#ff9800" />
          </LineChart>
        </ResponsiveContainer>

      </CardContent>
    </Card>
  );
}

export default LiveCharts;
