import { Link } from "react-router-dom";

function Header() {
  return (
    <header>
      <h1>Smart Facility Monitoring System</h1>
      <nav>
        <Link to="/admin">Admin</Link> |{" "}        
        <Button color="inherit" onClick={() => navigate("/admin/devices")}>
          DEVICES
        </Button>
        <Link to="/technician">Technician</Link>
      </nav>
      <hr />
    </header>
  );
}

export default Header;
