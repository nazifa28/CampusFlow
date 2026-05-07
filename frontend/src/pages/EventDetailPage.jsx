import React from "react";
import { useParams } from "react-router-dom";
import { useEvent } from "../hooks/useEvents";
import api from "../api";
import toast from "react-hot-toast";

const EventDetailPage = () => {
  const { id } = useParams();
  const { data, isLoading } = useEvent(id);
  const event = data?.data;

  const API_URL = "http://localhost:5000";

  const getBannerSrc = (bannerImage) => {
    if (!bannerImage) {
      return "https://via.placeholder.com/1200x400?text=Event+Banner";
    }

    // Normalize windows paths / backslashes
    const raw = String(bannerImage).replace(/\\/g, "/");

    // Already absolute URL
    if (raw.startsWith("http")) return raw;

    // Handle old records where bannerImage stored an absolute path:
    // e.g. D:/.../backend/uploads/1699-123.jpg
    const uploadsIndex = raw.lastIndexOf("/uploads/");
    if (uploadsIndex !== -1) {
      const rel = raw.slice(uploadsIndex + "/uploads/".length);
      return `${API_URL}/uploads/${rel}`;
    }

    // Handle new records stored as /uploads/<file>
    if (raw.startsWith("/uploads/")) return `${API_URL}${raw}`;
    if (raw.startsWith("uploads/")) return `${API_URL}/${raw}`;
    return `${API_URL}/uploads/${raw}`;
  };

  const handleRSVP = async () => {
    try {
      const res = await api.post(`/rsvp/${id}`);
      toast.success(res?.data?.message || "RSVP updated");
    } catch (error) {
      toast.error(error?.response?.data?.message || "RSVP failed");
    }
  };

  if (isLoading || !event) return <div className="container" style={{padding: "50px"}}>Loading...</div>;

  // BRAC University Merul Badda coordinates
  const lat = 23.7748;
  const lng = 90.4043;
  const mapUrl = `https://www.bing.com/maps/embed?h=500&w=600&cp=${lat}~${lng}&lvl=17&typ=s&sty=r&src=SHELL&FORM=MBEDV8`;

  return (
    <div className="container" style={{ padding: "2rem 0" }}>
      
      {/* 1. Event Banner */}
      <div style={{ width: "100%", height: "300px", marginBottom: "1.5rem", borderRadius: "15px", overflow: "hidden", background: "#eee" }}>
        <img 
          src={getBannerSrc(event.bannerImage)} 
          alt={event.title ? `${event.title} banner` : "Event banner"} 
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/1200x400?text=Event+Banner"; }}
        />
      </div>

      <div className="card" style={{ 
        display: "flex", 
        flexDirection: "row", 
        borderRadius: "15px", 
        overflow: "hidden", 
        boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
        background: "#fff",
        minHeight: "500px"
      }}>
        
        {/* 2. Content Side (Restored Description & Details) */}
        <div style={{ flex: 1, padding: "3rem" }}>
          <h2 style={{ color: "#006a4e", marginBottom: "1rem" }}>{event.title}</h2>
          <p style={{ color: "#666", marginBottom: "2rem" }}>{event.description}</p>
          
          <div style={{ background: "#f1f8f5", padding: "1.5rem", borderRadius: "10px", borderLeft: "5px solid #006a4e" }}>
            <p><strong>📍 Venue:</strong> {event.locationName || "BRAC University Campus"}</p>
            {event.locationDetails ? (
              <p style={{ marginTop: 8, color: "#333" }}>
                {event.locationDetails}
              </p>
            ) : (
              <p style={{ fontSize: "0.9rem", marginTop: 10 }}>Kha 224 Pragati Sarani, Merul Badda, Dhaka</p>
            )}

            <p style={{ marginTop: 12 }}>
              <strong>🕒 Start:</strong> {event.startDate ? new Date(event.startDate).toLocaleString() : "—"}
            </p>
            <p>
              <strong>🕒 End:</strong> {event.endDate ? new Date(event.endDate).toLocaleString() : "—"}
            </p>

            {event.recurringType && event.recurringType !== "none" && (
              <p style={{ marginTop: 10 }}>
                <span className="badge" style={{ background: "var(--gold)" }}>🔁 {event.recurringType}</span>
              </p>
            )}

            <p style={{ marginTop: 12, color: "var(--muted)" }}>
              <strong>Attendance:</strong> {event.confirmedCount || 0}/{event.capacity || 0} confirmed
              {typeof event.waitlistCount === "number" && event.waitlistCount > 0 ? ` • ${event.waitlistCount} waitlisted` : ""}
            </p>
          </div>

          <button 
            onClick={handleRSVP}
            style={{ 
              marginTop: "2rem", width: "100%", padding: "15px", 
              background: "#006a4e", color: "white", border: "none", 
              borderRadius: "8px", fontWeight: "bold", cursor: "pointer"
            }}
          >
            Confirm RSVP
          </button>
        </div>

        {/* 3. Map Side (Restored) */}
        <div style={{ flex: 1.2, background: "#eee" }}>
          <iframe
            title="BRACU Map"
            width="100%"
            height="100%"
            frameBorder="0"
            src={mapUrl}
            scrolling="no"
          ></iframe>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;