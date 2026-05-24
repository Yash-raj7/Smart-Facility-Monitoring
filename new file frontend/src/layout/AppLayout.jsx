import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { Link, Outlet, useNavigate } from "react-router-dom";
import ChatWidget from "../components/ChatWidget";
function AppLayout() {
  const role = localStorage.getItem("role");
  const navigate = useNavigate();

 
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  };

  return (
    <>
      
<AppBar
  position="static"
  sx={{
    background: "linear-gradient(135deg, #021429, #0f4c75)",  
    boxShadow: "0 4px 20px rgba(0,0,0,0.5)",                
    borderBottom: "1px solid rgba(33,203,243,0.2)"           
  }}
>

        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Smart Facility Monitoring System
          </Typography>

         
          {role === "ADMIN" && (
            <>
              <Button color="inherit" component={Link} to="/admin">
                ADMIN
              </Button>
              <Button color="inherit" component={Link} to="/admin/devices">
                DEVICES
              </Button>
            </>
          )}

          
          {role === "TECHNICIAN" && (
            <>
              <Button color="inherit" component={Link} to="/technician">
                SENSOR INPUT
              </Button>
              <Button
                color="inherit"
                component={Link}
                to="/technician/alerts"
              >
                ALERTS
              </Button>
            </>
          )}

          
          {role && (
            <Button color="inherit" onClick={handleLogout}>
              LOGOUT
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Box sx={{ padding: 3 }}>
        <Outlet />
        <ChatWidget />
      </Box>
    </>
  );
}

export default AppLayout;