import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const WaitlistPage = () => {
  const { user } = useAuth();
  const [selectedEventId, setSelectedEventId] = useState("");
  const isAdmin = user?.role === "admin" || String(user?.email || "").toLowerCase() === "nazifa.tahsin@g.bracu.ac.bd";

  const { data: eventsResp } = useQuery({
    queryKey: ["waitlist-events", isAdmin],
    queryFn: async () =>
      isAdmin ? (await api.get("/admin/dashboard")).data : (await api.get("/events/my")).data
  });

  const events = isAdmin ? eventsResp?.data?.allEvents || [] : eventsResp?.data || [];
  const activeEventId = selectedEventId || events[0]?._id;

  const { data: attendeesResp } = useQuery({
    queryKey: ["event-waitlist", activeEventId],
    enabled: Boolean(activeEventId),
    queryFn: async () => (await api.get(`/rsvp/event/${activeEventId}`)).data
  });

  const waitlisted = (attendeesResp?.data || []).filter((a) => a.status === "waitlisted");

  return (
    <div className="container" style={{ padding: "1.2rem 0 2rem" }}>
      <h2>Waitlist Management</h2>
      <div className="card" style={{ padding: "1rem", marginTop: "1rem" }}>
        <label htmlFor="eventSelect">Select event</label>
        <select
          id="eventSelect"
          value={activeEventId || ""}
          onChange={(e) => setSelectedEventId(e.target.value)}
          style={{ marginTop: 8 }}
        >
          {events.map((event) => (
            <option key={event._id} value={event._id}>
              {event.title}
            </option>
          ))}
        </select>
      </div>

      <div className="card" style={{ padding: "1rem", marginTop: "1rem" }}>
        <h3>Waitlisted Attendees</h3>
        {waitlisted.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>No waitlisted attendees for this event.</p>
        ) : (
          waitlisted.map((entry) => (
            <div
              key={entry._id}
              style={{
                borderBottom: "1px solid var(--border)",
                padding: "0.7rem 0",
                display: "flex",
                justifyContent: "space-between"
              }}
            >
              <div>
                <strong>{entry.user?.firstName} {entry.user?.lastName}</strong>
                <div style={{ color: "var(--muted)" }}>{entry.user?.email}</div>
              </div>
              <div className="badge" style={{ background: "var(--surface2)" }}>
                #{entry.waitlistPosition || "-"}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default WaitlistPage;
