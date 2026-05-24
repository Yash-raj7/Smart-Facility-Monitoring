import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./layout/AppLayout";

import Login from "./pages/Login";

import AdminDashboard from "./pages/AdminDashboard";
import AdminDevices from "./pages/AdminDevices";
import AdminSensorReadings from "./pages/AdminSensorReadings";
import AdminAlertHistory from "./pages/AdminAlertHistory";

import TechnicianDashboard from "./pages/TechnicianDashboard";
import TechnicianAlerts from "./pages/TechnicianAlerts";

/* ✅ SIMPLE ROLE GUARD */
const RequireRole = ({ allowedRoles, children }) => {
  const role = localStorage.getItem("role");

  if (!role) {
    return <Navigate to="/" replace />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ✅ LOGIN */}
        <Route path="/" element={<Login />} />

        {/* ✅ ALL PAGES UNDER LAYOUT */}
        <Route element={<AppLayout />}>

          {/* ✅ ADMIN ROUTES */}
          <Route
            path="/admin"
            element={
              <RequireRole allowedRoles={["ADMIN"]}>
                <AdminDashboard />
              </RequireRole>
            }
          />

          <Route
            path="/admin/devices"
            element={
              <RequireRole allowedRoles={["ADMIN"]}>
                <AdminDevices />
              </RequireRole>
            }
          />

          <Route
            path="/admin/alerts/history"
            element={
              <RequireRole allowedRoles={["ADMIN"]}>
                <AdminAlertHistory />
              </RequireRole>
            }
          />

          {/* ✅ SENSORS — BOTH ROLES CAN SEE */}
          <Route
            path="/admin/sensors"
            element={
              <RequireRole allowedRoles={["ADMIN", "TECHNICIAN"]}>
                <AdminSensorReadings />
              </RequireRole>
            }
          />

          {/* ✅ TECHNICIAN ROUTES */}
          <Route
            path="/technician"
            element={
              <RequireRole allowedRoles={["TECHNICIAN"]}>
                <TechnicianDashboard />
              </RequireRole>
            }
          />

          <Route
            path="/technician/alerts"
            element={
              <RequireRole allowedRoles={["TECHNICIAN"]}>
                <TechnicianAlerts />
              </RequireRole>
            }
          />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;