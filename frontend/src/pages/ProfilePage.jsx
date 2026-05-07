import React, { useState } from "react";
import toast from "react-hot-toast";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { useMyRsvps } from "../hooks/useEvents";

const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const { data } = useMyRsvps();
  const [form, setForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    department: user?.department || "",
    bio: user?.bio || ""
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: ""
  });

  const save = async (e) => {
    e.preventDefault();
    try {
      const { data: resp } = await api.put("/users/profile", form);
      setUser(resp.user);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not update profile");
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmNewPassword) {
      toast.error("New passwords do not match");
      return;
    }
    try {
      await api.put("/users/password", {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      });
      setPwForm({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
      toast.success("Password changed successfully");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not change password");
    }
  };

  return (
    <div className="container" style={{ padding: "1.2rem 0 2rem" }}>
      <div className="grid" style={{ gridTemplateColumns: "2fr 1fr" }}>
        <div className="card" style={{ padding: "1rem" }}>
          <h2>My Profile</h2>
          <form onSubmit={save} className="grid" style={{ marginTop: "0.8rem" }}>
            <input className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            <input className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input className="input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            <textarea rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            <button type="submit" className="btn btn-primary">Save</button>
          </form>

          <div className="card" style={{ padding: "1rem", marginTop: "1rem" }}>
            <h3>Change Password</h3>
            <form onSubmit={changePassword} className="grid" style={{ marginTop: "0.8rem" }}>
              <input
                className="input"
                type="password"
                placeholder="Current Password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                required
              />
              <input
                className="input"
                type="password"
                placeholder="New Password"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                required
              />
              <input
                className="input"
                type="password"
                placeholder="Confirm New Password"
                value={pwForm.confirmNewPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmNewPassword: e.target.value })}
                required
              />
              <button type="submit" className="btn btn-secondary">Update Password</button>
            </form>
            <div style={{ marginTop: 10 }}>
              <a href="/forgot-password">Forgot your password?</a>
            </div>
          </div>
        </div>
        <div className="card" style={{ padding: "1rem" }}>
          <h3>RSVP History</h3>
          <div className="grid" style={{ marginTop: "0.7rem" }}>
            {(data?.data || []).map((rsvp) => (
              <div key={rsvp._id} className="card" style={{ padding: "0.6rem" }}>
                <strong>{rsvp.event?.title}</strong>
                <div className="badge" style={{ background: "var(--surface2)", marginTop: 5 }}>{rsvp.status}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
