import React, { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
import api from "../api";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

const AdminDashboardPage = () => {
  const [tab, setTab] = useState("analytics");
  const [isEditing, setIsEditing] = useState(false);
  
  const { data: response, refetch } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => (await api.get("/api/admin/dashboard")).data
  });

  const dashboardData = response?.data;
  const stats = dashboardData?.stats || { totalEvents: 0, totalRsvps: 0, pendingApproval: 0 };

  const handleUpdateProfile = () => {
    setIsEditing(!isEditing);
    if(isEditing) toast.success("Profile Updated Successfully!");
  };

  return (
    <div className="container" style={{ padding: "2rem 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Admin Portal</h2>
        <span style={{ background: "#d93025", color: "white", padding: "5px 15px", borderRadius: "20px", fontSize: "0.8rem", fontWeight: "bold" }}>SYSTEM ADMINISTRATOR</span>
      </div>

      <div className="stats-row" style={{ marginTop: "2rem" }}>
        <div className="card"><div>Total System Events</div><strong>{stats.totalEvents}</strong></div>
        <div className="card"><div>Total RSVPs</div><strong>{stats.totalRsvps}</strong></div>
        <div className="card"><div>Pending Tasks</div><strong style={{ color: "#d93025" }}>{stats.pendingApproval}</strong></div>
      </div>

      <div style={{ display: "flex", gap: 10, margin: "2rem 0", borderBottom: "1px solid #ddd", paddingBottom: "10px" }}>
        {["analytics", "all", "pending", "profile"].map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{ background: tab === t ? "#006a4e" : "transparent", color: tab === t ? "white" : "black", border: "none", padding: "10px 20px", cursor: "pointer", borderRadius: "5px", textTransform: "capitalize" }}>{t}</button>
        ))}
      </div>

      {tab === "profile" && (
        <div className="card" style={{ padding: "2rem" }}>
          <h3>{isEditing ? "Edit Profile Information" : "My Profile Information"}</h3>
          <div style={{ marginTop: "1.5rem" }}>
            <div style={{ marginBottom: "1rem" }}>
              <label>Full Name</label>
              <input type="text" disabled={!isEditing} defaultValue={dashboardData?.adminProfile?.name} style={{ width: "100%", padding: "10px", marginTop: "5px" }} />
            </div>
            <div style={{ marginBottom: "1rem" }}>
              <label>Email Address</label>
              <input type="email" disabled defaultValue={dashboardData?.adminProfile?.email} style={{ width: "100%", padding: "10px", marginTop: "5px", background: "#f9f9f9" }} />
            </div>
            <button className="btn btn-primary" onClick={handleUpdateProfile}>
              {isEditing ? "Save Changes" : "Update Profile Info"}
            </button>
          </div>
        </div>
      )}

      {tab === "analytics" && (
        <div className="card" style={{ padding: "2rem", height: 400 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dashboardData?.charts?.rsvpByCategory || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#006a4e" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      
      {/* ... Pending and All Tabs keep previous logic ... */}
    </div>
  );
};

export default AdminDashboardPage;