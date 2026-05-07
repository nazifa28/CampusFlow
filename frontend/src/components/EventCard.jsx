import React from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000";

const getBannerThumbSrc = (bannerImage) => {
  if (!bannerImage) return "https://via.placeholder.com/600x300?text=Event";
  const raw = String(bannerImage).replace(/\\/g, "/");
  if (raw.startsWith("http")) return raw;
  const uploadsIndex = raw.lastIndexOf("/uploads/");
  if (uploadsIndex !== -1) {
    const rel = raw.slice(uploadsIndex + "/uploads/".length);
    return `${API_URL}/uploads/${rel}`;
  }
  if (raw.startsWith("/uploads/")) return `${API_URL}${raw}`;
  if (raw.startsWith("uploads/")) return `${API_URL}/${raw}`;
  return `${API_URL}/uploads/${raw}`;
};

const iconByCategory = {
  seminar: "🎓",
  workshop: "🛠️",
  cultural: "🎭",
  sports: "🏆",
  tech: "💻",
  social: "🤝"
};

const EventCard = ({ event, onRsvp }) => {
  const fill = Math.min(100, Math.round((event.confirmedCount / event.capacity) * 100 || 0));

  return (
    <article className="card event-card" style={{ overflow: "hidden" }}>
      <div style={{ height: 120, background: "#f3f3f3", overflow: "hidden" }}>
        <img
          src={getBannerThumbSrc(event.bannerImage)}
          alt={event.title ? `${event.title} thumbnail` : "Event thumbnail"}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://via.placeholder.com/600x300?text=Event";
          }}
        />
      </div>
      <div className={`bg-${event.category}`} style={{ minHeight: 130, padding: "0.9rem", color: "white", position: "relative" }}>
        <Link className="badge" to={`/categories/${event.category}`} style={{ background: "rgba(255,255,255,0.2)" }}>{event.category}</Link>
        {event.isTrending && <span className="badge" style={{ background: "var(--gold)", position: "absolute", right: 10, top: 10 }}>Trending</span>}
        <div style={{ fontSize: "2rem", marginTop: "0.3rem" }}>{iconByCategory[event.category] || "📌"}</div>
        {event.recurringType !== "none" && <span className="badge" style={{ background: "rgba(0,0,0,0.25)", position: "absolute", right: 10, bottom: 10 }}>{event.recurringType}</span>}
      </div>
      <div style={{ padding: "1rem" }}>
        <h3 style={{ marginBottom: "0.35rem" }}>{event.title}</h3>
        <p style={{ color: "var(--muted)", margin: "0.2rem 0" }}>{new Date(event.startDate).toLocaleString()}</p>
        <p style={{ color: "var(--muted)", margin: "0.2rem 0" }}>{event.locationName}</p>

        <div style={{ marginTop: "0.6rem", display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
          {(event.tags || []).slice(0, 3).map((tag) => (
            <span key={tag} className="badge" style={{ background: "var(--surface2)" }}>{tag}</span>
          ))}
        </div>

        <div style={{ marginTop: "0.8rem" }}>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>{event.confirmedCount}/{event.capacity} attending</div>
          <div style={{ background: "#edf0ff", borderRadius: 99, height: 7 }}>
            <div style={{ width: `${fill}%`, background: "linear-gradient(120deg,var(--teal),var(--accent3))", borderRadius: 99, height: 7 }} />
          </div>
        </div>

        <div style={{ marginTop: "0.9rem", display: "flex", gap: "0.5rem" }}>
          <button type="button" onClick={() => onRsvp?.(event)} className="btn btn-primary">Join</button>
          <Link className="btn btn-secondary" to={`/events/${event._id}`}>Details</Link>
        </div>
      </div>
    </article>
  );
};

export default EventCard;
