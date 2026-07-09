import { NavLink, Outlet } from "react-router-dom";

const linkStyle = ({ isActive }: { isActive: boolean }) => ({
  padding: "8px 14px",
  textDecoration: "none",
  color: isActive ? "#1a1a1a" : "#666",
  fontWeight: isActive ? 600 : 400,
  borderBottom: isActive ? "2px solid #1a1a1a" : "2px solid transparent",
});

export default function Layout() {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 20, marginBottom: 4 }}>AI Resume Review — Admin Console</h1>
      <p style={{ color: "#666", marginTop: 0, marginBottom: 20 }}>
        Yesreal Technologies · Recruitment Operations
      </p>
      <nav style={{ display: "flex", gap: 4, borderBottom: "1px solid #e2e2e2", marginBottom: 24 }}>
        <NavLink to="/jobs" style={linkStyle}>Jobs</NavLink>
        <NavLink to="/candidates" style={linkStyle}>Candidates</NavLink>
        <NavLink to="/review" style={linkStyle}>Trigger Review</NavLink>
        <NavLink to="/history" style={linkStyle}>History</NavLink>
      </nav>
      <Outlet />
    </div>
  );
}
