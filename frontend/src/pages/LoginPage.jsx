import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const submit = async (e) => {
    e.preventDefault();
    await login(form);
    navigate("/");
  };

  return (
    <div className="container" style={{ padding: "2rem 0" }}>
      <div className="card" style={{ maxWidth: 460, margin: "0 auto", padding: "1.2rem" }}>
        <h2>Welcome Back</h2>
        <form onSubmit={submit} className="grid" style={{ marginTop: "1rem" }}>
          <input className="input" type="email" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" type="password" placeholder="Password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button className="btn btn-primary" type="submit">Login</button>
        </form>
        <div style={{ marginTop: "1rem", display: "flex", justifyContent: "space-between" }}>
          <Link to="/forgot-password">Forgot password</Link>
          <Link to="/register">Create account</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
