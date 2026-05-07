import React from "react";
import FeedbackForm from "./FeedbackForm";

const EventModal = ({ event, onClose, onRsvp }) => {
  if (!event) return null;

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 80, overflowY: "auto" }}>
      <div className="card" style={{ width: "min(820px, 95%)", margin: "2rem auto", padding: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
          <h2>{event.title}</h2>
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
        <p>{event.description}</p>
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="card" style={{ padding: "0.8rem" }}>
            <strong>When</strong>
            <p>{new Date(event.startDate).toLocaleString()}</p>
            <strong>Where</strong>
            <p>{event.locationName}</p>
          </div>
          <div className="card" style={{ padding: "0.8rem" }}>
            <strong>Capacity</strong>
            <p>{event.confirmedCount || 0}/{event.capacity}</p>
            <button className="btn btn-primary" onClick={() => onRsvp?.(event)}>RSVP</button>
          </div>
        </div>
        <div className="card" style={{ marginTop: "1rem", padding: "1rem", background: "var(--surface2)" }}>
          <strong>Campus map (placeholder)</strong>
          <div style={{ height: 180, borderRadius: 10, marginTop: 10, background: "linear-gradient(120deg,#dde3ff,#f0eafe)" }} />
        </div>
        <FeedbackForm eventId={event._id} />
      </div>
    </div>
  );
};

export default EventModal;
