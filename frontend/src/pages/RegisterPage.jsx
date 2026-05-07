import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    studentId: "",
    role: "student",
    department: ""
  });

  const submit = async (e) => {
    e.preventDefault();
    await register(form);
    navigate("/");
  };

  return (
    <div className="container" style={{ padding: "2rem 0" }}>
      <div className="card" style={{ maxWidth: 700, margin: "0 auto", padding: "1.2rem" }}>
        <h2>Create your CampusFlow account</h2>
        <form onSubmit={submit} className="grid" style={{ marginTop: "1rem", gridTemplateColumns: "1fr 1fr" }}>
          <input className="input" placeholder="First name" onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
          <input className="input" placeholder="Last name" onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
          <input className="input" type="email" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="Student ID" onChange={(e) => setForm({ ...form, studentId: e.target.value })} />
          <input className="input" type="password" placeholder="Password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <input className="input" placeholder="Department" onChange={(e) => setForm({ ...form, department: e.target.value })} />
          <select onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="student">Student</option>
            <option value="organizer">Organizer</option>
            <option value="faculty">Faculty</option>
          </select>
          <button className="btn btn-primary" type="submit">Register</button>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
