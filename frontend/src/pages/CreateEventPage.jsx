import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import api from "../api";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const CreateEventPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [bannerImage, setBannerImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "seminar",
    startDate: "",
    endDate: "",
    locationName: "",
    locationDetails: "",
    capacity: 50,
    waitlistEnabled: true,
    recurringType: "none",
    tags: ""
  });

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => payload.append(key, value));
      if (bannerImage) payload.append("bannerImage", bannerImage);

      const res = await api.post("/events", payload, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      toast.success(res?.data?.message || "Event submitted for approval");
      navigate("/organizer");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not create event");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container" style={{ padding: "2rem 0" }}>Loading...</div>;
  const email = String(user?.email || "").toLowerCase();
  const canCreate =
    email === "nazifa.tahsin@g.bracu.ac.bd" ||
    (user?.role === "organizer" && email.endsWith("@bracu.org"));
  if (!canCreate) return <Navigate to="/" replace />;

  return (
    <div className="container" style={{ padding: "1.2rem 0 2rem" }}>
      <div className="card" style={{ padding: "1.2rem" }}>
        <h2>Create Event</h2>
        <p style={{ color: "var(--muted)" }}>Submit your event for admin approval.</p>
        <form onSubmit={submit} className="grid" style={{ marginTop: "1rem", gridTemplateColumns: "1fr 1fr" }}>
          <input className="input" placeholder="Event title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="seminar">Seminar</option>
            <option value="workshop">Workshop</option>
            <option value="cultural">Cultural</option>
            <option value="sports">Sports</option>
            <option value="tech">Tech</option>
            <option value="social">Social</option>
          </select>
          <textarea style={{ gridColumn: "1 / -1" }} rows={5} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          <input className="input" type="datetime-local" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
          <input className="input" type="datetime-local" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
          <input className="input" placeholder="Venue / location" value={form.locationName} onChange={(e) => setForm({ ...form, locationName: e.target.value })} required />
          <input className="input" placeholder="Location details" value={form.locationDetails} onChange={(e) => setForm({ ...form, locationDetails: e.target.value })} />
          <input className="input" type="number" min={1} placeholder="Guest limit" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
          <select value={form.recurringType} onChange={(e) => setForm({ ...form, recurringType: e.target.value })}>
            <option value="none">No recurrence</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
          <input className="input" style={{ gridColumn: "1 / -1" }} placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          <label style={{ gridColumn: "1 / -1" }}>
            Event Banner/Image
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setBannerImage(file);
                setPreviewUrl(file ? URL.createObjectURL(file) : "");
              }}
            />
          </label>
          {previewUrl && (
            <div style={{ gridColumn: "1 / -1" }}>
              <img src={previewUrl} alt="Banner preview" style={{ width: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 10 }} />
            </div>
          )}
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit for Approval"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateEventPage;