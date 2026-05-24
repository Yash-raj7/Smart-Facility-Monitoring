import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  InputAdornment,
  Checkbox,
  FormControlLabel
} from "@mui/material";

import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";

function Login() {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Please enter username and password");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:8080/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
      });

      if (!response.ok) {
        const err = await response.text();
        setError(err);
        return;
      }

      const data = await response.json();

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);

      if (data.role === "ADMIN") navigate("/admin");
      else if (data.role === "TECHNICIAN") navigate("/technician");

    } catch {
      setError("Something went wrong during login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "radial-gradient(circle at top, #0f4c75, #020c1b)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2
      }}
    >

      {/* ✅ IMPORTANT FIX: give height to GRID */}
      <Grid
        container
        maxWidth="lg"
        sx={{ height: "80vh" }}   // ✅ this fixes vertical alignment
      >

        {/* ✅ LEFT SIDE */}
        <Grid
          item
          xs={12}
          md={6}
          sx={{
            display: { xs: "none", md: "flex" },
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
            color: "white",
            textAlign: "center",
            p: 4
          }}
        >

          <Typography variant="h3" gutterBottom>
            Smart Facility Monitoring
          </Typography>

          <Typography sx={{ opacity: 0.7, maxWidth: 420 }}>
            Monitor temperature, humidity, and power systems in real-time
            with intelligent alerts and live insights.
          </Typography>

          {/* ✅ IMAGE */}
          <Box
            component="img"
            src="/Smart home-bro.png"
            alt="Smart Facility Illustration"
            sx={{
              width: "100%",
              maxWidth: 420,
              mt: 4,
              objectFit: "contain",
              filter: "drop-shadow(0px 0px 20px rgba(33,203,243,0.3))",
              transition: "0.3s",
              "&:hover": {
                transform: "scale(1.02)"
              }
            }}
          />

        </Grid>

        {/* ✅ RIGHT SIDE (FIXED CENTERING) */}
        <Grid
          item
          xs={12}
          md={6}
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center"   // ✅ now works properly
          }}
        >

          <Card
            sx={{
              width: "100%",
              maxWidth: 420,
              backdropFilter: "blur(12px)",
              background: "rgba(255,255,255,0.08)",
              borderRadius: 4,
              boxShadow: "0 10px 40px rgba(0,0,0,0.6)"
            }}
          >
            <CardContent sx={{ p: 4 }}>

              <Typography variant="h5" gutterBottom color="white">
                Login to Your Smart Dashboard
              </Typography>

              {/* ✅ ERROR */}
              {error && (
                <Typography color="error" sx={{ mb: 1 }}>
                  {error}
                </Typography>
              )}

              {/* ✅ USERNAME */}
              <TextField
                fullWidth
                margin="normal"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ color: "#90caf9" }} />
                    </InputAdornment>
                  )
                }}
                sx={{
                  input: { color: "white" },
                  "& .MuiOutlinedInput-root": {
                    "& fieldset": { borderColor: "#4f83cc" },
                    "&:hover fieldset": { borderColor: "#90caf9" },
                    "&.Mui-focused fieldset": {
                      borderColor: "#90caf9",
                      boxShadow: "0 0 5px #90caf9"
                    }
                  }
                }}
              />

              {/* ✅ PASSWORD */}
              <TextField
                fullWidth
                type="password"
                margin="normal"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: "#90caf9" }} />
                    </InputAdornment>
                  )
                }}
                sx={{
                  input: { color: "white" },
                  "& .MuiOutlinedInput-root": {
                    "& fieldset": { borderColor: "#4f83cc" },
                    "&:hover fieldset": { borderColor: "#90caf9" },
                    "&.Mui-focused fieldset": {
                      borderColor: "#90caf9",
                      boxShadow: "0 0 5px #90caf9"
                    }
                  }
                }}
              />

              {/* ✅ REMEMBER ME */}
              <Box sx={{ mt: 1 }}>
                <FormControlLabel
                  control={<Checkbox size="small" />}
                  label="Remember Me"
                />
              </Box>

              {/* ✅ BUTTON */}
              <Button
                fullWidth
                variant="contained"
                disabled={loading}
                onClick={handleLogin}
                sx={{
                  mt: 3,
                  height: 46,
                  fontWeight: "bold",
                  background: "linear-gradient(90deg, #2196f3, #21cbf3)",
                  transition: "0.3s",
                  "&:hover": {
                    transform: "scale(1.03)",
                    boxShadow: "0 4px 15px rgba(33,203,243,0.5)"
                  }
                }}
              >
                {loading ? "Logging in..." : "Login"}
              </Button>

            </CardContent>
          </Card>

        </Grid>

      </Grid>
    </Box>
  );
}

export default Login;
