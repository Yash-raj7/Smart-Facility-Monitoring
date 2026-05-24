import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  CartesianGrid,
  Area
} from "recharts";

import { Box, Typography } from "@mui/material";
import { useEffect, useState } from "react";

function AlertMiniChart({ sensorType, liveData, initialValue }) {

  const [data, setData] = useState([]);

  const getThreshold = () => {
    if (sensorType === "TEMPERATURE") return 40;
    if (sensorType === "HUMIDITY") return 50;
    if (sensorType === "POWER") return 200;
    return null;
  };

  const threshold = getThreshold();

  useEffect(() => {
    if (initialValue != null && data.length === 0) {
      setData([
        {
          time: new Date().toLocaleTimeString(),
          value: initialValue
        }
      ]);
    }
  }, [initialValue]);

  useEffect(() => {
    if (!liveData) return;

    setData(prev => {
      if (prev.length === 0) return prev;

      const lastValue = prev[prev.length - 1].value;
      let newValue = lastValue;

      if (liveData.sensorType === sensorType) {
        newValue = liveData.value;
      }

      return [
        ...prev,
        {
          time: new Date(liveData.timestamp).toLocaleTimeString(),
          value: newValue
        }
      ].slice(-20);
    });

  }, [liveData, sensorType]);

  const chartData = data.map(d => ({
    ...d,
    base: threshold || 0,
    danger:
      threshold && d.value > threshold
        ? d.value - threshold
        : 0
  }));

  return (
    <Box sx={{ mt: 2 }}>

      
      <Typography
        variant="caption"
        sx={{ color: "#ffffff", opacity: 0.9 }}
      >
        📊 {sensorType} Trend
      </Typography>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData}>

          
          <CartesianGrid
            stroke="rgba(255,255,255,0.2)"
            strokeDasharray="3 3"
          />

          
          <XAxis
            dataKey="time"
            stroke="#ffffff"                 
            tick={{
              fill: "#ffffff",              
              fontSize: 10
            }}
          />
          <YAxis
            stroke="#ffffff"
            tick={{
              fill: "#ffffff",
              fontSize: 10
            }}
            width={40}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0f4c75",
              border: "none",
              color: "#ffffff",
              borderRadius: 6
            }}
            labelStyle={{ color: "#ffffff" }}
            formatter={(value, name) => {
              if (name === "value") return [`${value}`, "Value"];
              return null;
            }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#21cbf3"   
            strokeWidth={2}
            dot={false}
          />
          {threshold && (
            <>
              <Area
                type="monotone"
                dataKey="base"
                stackId="1"
                fill="transparent"
                stroke="none"
              />

              <Area
                type="monotone"
                dataKey="danger"
                stackId="1"
                fill="rgba(211, 47, 47, 0.35)"
                stroke="none"
              />
            </>
          )}

        
          {threshold && (
            <ReferenceLine
              y={threshold}
              stroke="#ff5252"
              strokeDasharray="5 5"
              label={{
                value: `Threshold (${threshold})`,
                position: "right",
                fill: "#ffffff",   
                fontSize: 11
              }}
            />
          )}

        </LineChart>
      </ResponsiveContainer>

      {data.length === 0 && (
        <Typography sx={{ fontSize: "11px", color: "#ccc" }}>
          Waiting for live data...
        </Typography>
      )}

    </Box>
  );
}

export default AlertMiniChart;