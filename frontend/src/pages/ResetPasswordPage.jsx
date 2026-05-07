import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      toast.success("Password reset successful");
      navigate("/login");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Reset failed");
    }
  };

  return (
    <div className="container" style={{ padding: "2rem 0" }}>
      <div className="card" style={{ maxWidth: 460, margin: "0 auto", padding: "1.2rem" }}>
        <h2>Set New Password</h2>
        <form onSubmit={submit} className="grid" style={{ marginTop: "1rem" }}>
          <input className="input" type="password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <input className="input" type="password" placeholder="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          <button type="submit" className="btn btn-primary">Update password</button>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
