import React, { useState } from "react";
import toast from "react-hot-toast";
import api from "../api";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/auth/forgot-password", { email });
      toast.success("Reset link sent to your email");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not send reset link");
    }
  };

  return (
    <div className="container" style={{ padding: "2rem 0" }}>
      <div className="card" style={{ maxWidth: 460, margin: "0 auto", padding: "1.2rem" }}>
        <h2>Reset Password</h2>
        <form onSubmit={submit} className="grid" style={{ marginTop: "1rem" }}>
          <input className="input" type="email" placeholder="University email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" className="btn btn-primary">Send reset link</button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
