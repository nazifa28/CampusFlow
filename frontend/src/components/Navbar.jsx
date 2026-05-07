import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import api from "../api";

const Navbar = () => {
  const { user, logout } = useAuth();
  const [openNotifications, setOpenNotifications] = useState(false);
  
  const email = String(user?.email || "").toLowerCase();
  const isAdmin = user?.role === "admin" || email === "nazifa.tahsin@g.bracu.ac.bd";
  const canCreateEvents =
    email === "nazifa.tahsin@g.bracu.ac.bd" ||
    (user?.role === "organizer" && email.endsWith("@bracu.org"));
  const isOrg = user?.role === "organizer" || user?.role === "faculty" || isAdmin;

  const { data: notificationsResp, refetch: refetchNotifications } = useQuery({
    queryKey: ["my-notifications"],
    enabled: Boolean(user),
    refetchInterval: 20000,
    queryFn: async () => (await api.get("/notifications/my")).data
  });
  const notifications = notificationsResp?.data || [];
  const unreadCount = notificationsResp?.unreadCount || 0;

  const markAllRead = async () => {
    await api.patch("/notifications/read-all");
    refetchNotifications();
  };

  const navStyle = {
    background: "#006a4e",
    padding: "12px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
    color: "white"
  };

  const linkStyle = {
    color: "white",
    textDecoration: "none",
    fontWeight: "500",
    fontSize: "0.95rem",
  };

  const adminLinkStyle = {
    ...linkStyle,
    background: "#d93025",
    padding: "6px 12px",
    borderRadius: "4px",
    fontWeight: "bold"
  };

  return (
    <nav style={navStyle}>
      <Link to="/" style={{ ...linkStyle, fontSize: "1.4rem", fontWeight: "bold", fontFamily: "Playfair Display" }}>
        CampusFlow
      </Link>

      <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
        <Link to="/calendar" style={linkStyle}>Calendar</Link>
        <Link to="/trending" style={linkStyle}>Trending</Link>
        {user && <Link to="/profile" style={linkStyle}>Profile</Link>}

        {canCreateEvents && (
          <>
            <Link to="/events/create" style={linkStyle}>+ Create Event</Link>
          </>
        )}

        {isOrg && (
          <>
            <Link to="/organizer" style={linkStyle}>Club Dashboard</Link>
            <Link to="/waitlist" style={linkStyle}>Waitlist</Link>
          </>
        )}

        {isAdmin && (
          <Link to="/admin" style={adminLinkStyle}>Admin Portal</Link>
        )}

        {!user ? (
          <Link to="/login" style={{ ...linkStyle, border: "1px solid white", padding: "5px 15px", borderRadius: "20px" }}>
            Login
          </Link>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setOpenNotifications((prev) => !prev)}
                style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.4)", color: "white", borderRadius: 999, padding: "4px 10px", cursor: "pointer" }}
              >
                🔔 {unreadCount > 0 ? unreadCount : ""}
              </button>
              {openNotifications && (
                <div style={{ position: "absolute", right: 0, top: "120%", width: 360, background: "#fff", color: "#111", borderRadius: 10, boxShadow: "0 12px 24px rgba(0,0,0,0.2)", zIndex: 90, padding: "0.8rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <strong>Notifications</strong>
                    <button type="button" onClick={markAllRead} className="btn btn-secondary" style={{ padding: "0.3rem 0.7rem" }}>
                      Mark all read
                    </button>
                  </div>
                  <div style={{ maxHeight: 280, overflowY: "auto" }}>
                    {notifications.length === 0 ? (
                      <p style={{ color: "#666" }}>No notifications yet.</p>
                    ) : (
                      notifications.slice(0, 12).map((n) => (
                        <div key={n._id} style={{ padding: "0.5rem 0", borderBottom: "1px solid #efefef" }}>
                          <div style={{ fontWeight: 700 }}>{n.title}</div>
                          <div style={{ color: "#444", fontSize: 14 }}>{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <span style={{ fontSize: "0.8rem", fontWeight: "bold", padding: "2px 8px", background: "rgba(255,255,255,0.2)", borderRadius: "4px" }}>
               {isAdmin ? "ADMIN" : user.role.toUpperCase()}
            </span>
            <button 
              onClick={logout} 
              style={{ 
                background: "white", 
                color: "#006a4e", 
                border: "none", 
                padding: "5px 12px", 
                borderRadius: "4px", 
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              Logout ({user.name?.split(' ')[0]})
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;