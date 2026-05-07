import React, { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import api from "../api";

const OrganizerDashboardPage = () => {
  const [editing, setEditing] = useState(null);
  const { data, refetch } = useQuery({
    queryKey: ["organizer-events"],
    queryFn: async () => (await api.get("/events/my")).data
  });

  const stats = useMemo(() => {
    const events = data?.data || [];
    return {
      total: events.length,
      approved: events.filter((e) => e.approvalStatus === "approved").length,
      pending: events.filter((e) => e.approvalStatus === "pending").length
    };
  }, [data]);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/events/${editing._id}`, editing);
      toast.success("Event updated and sent for approval");
      setEditing(null);
      refetch();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Update failed");
    }
  };

  const cancelEvent = async (id) => {
    const ok = window.confirm("Cancel this event? Attendees will be notified.");
    if (!ok) return;
    try {
      await api.patch(`/events/${id}/cancel`);
      toast.success("Event cancelled and notifications sent");
      refetch();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not cancel event");
    }
  };

  const deleteEvent = async (id) => {
    const ok = window.confirm("Delete this event permanently? Attendees will be notified.");
    if (!ok) return;
    try {
      await api.delete(`/events/${id}`);
      toast.success("Event deleted");
      if (editing?._id === id) setEditing(null);
      refetch();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not delete event");
    }
  };

  const exportCsv = async (eventId) => {
    try {
      const resp = await api.get(`/rsvp/event/${eventId}`, {
        params: { export: "csv" },
        responseType: "blob"
      });

      const blob = new Blob([resp.data], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);

      // Try to read filename from server response; fallback if missing.
      const disposition = resp.headers?.["content-disposition"] || resp.headers?.["Content-Disposition"];
      const match = disposition?.match(/filename="?([^"]+)"?/i);
      const filename = match?.[1] || `attendees-${eventId}.csv`;

      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Export CSV failed");
    }
  };

  return (
    <div className="container" style={{ padding: "1.2rem 0 2rem" }}>
      <h2>Organizer Dashboard</h2>
      <div className="stats-row" style={{ marginTop: "1rem" }}>
        <div className="card" style={{ padding: "0.9rem" }}><div>Total Events</div><strong>{stats.total}</strong></div>
        <div className="card" style={{ padding: "0.9rem" }}><div>Approved</div><strong>{stats.approved}</strong></div>
        <div className="card" style={{ padding: "0.9rem" }}><div>Pending Approval</div><strong>{stats.pending}</strong></div>
      </div>
      <div className="card" style={{ padding: "1rem", marginTop: "1rem" }}>
        {(data?.data || []).map((event) => (
          <div key={event._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border)", padding: "0.7rem 0" }}>
            <div>
              <strong>{event.title}</strong>
              <div style={{ color: "var(--muted)" }}>{event.category} | {event.approvalStatus}</div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(event)}>Edit</button>
              <button type="button" className="btn btn-secondary" onClick={() => cancelEvent(event._id)}>Cancel</button>
              <button type="button" className="btn btn-secondary" onClick={() => deleteEvent(event._id)}>Delete</button>
              <button type="button" className="btn btn-primary" onClick={() => exportCsv(event._id)}>
                Export CSV
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="card" style={{ padding: "1rem", marginTop: "1rem" }}>
          <h3>Edit Event</h3>
          <form onSubmit={save} className="grid" style={{ marginTop: "0.8rem" }}>
            <input className="input" value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            <textarea className="input" rows={4} value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            <input className="input" value={editing.locationName || ""} onChange={(e) => setEditing({ ...editing, locationName: e.target.value })} />
            <input className="input" value={editing.campusMapUrl || ""} onChange={(e) => setEditing({ ...editing, campusMapUrl: e.target.value })} placeholder="Campus map link" />
            <button className="btn btn-primary" type="submit">Save changes</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default OrganizerDashboardPage;
