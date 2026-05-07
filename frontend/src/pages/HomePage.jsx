import React, { useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../api";
import EventCard from "../components/EventCard";
import FilterBar from "../components/FilterBar";
import EventModal from "../components/EventModal";
import { useEvents } from "../hooks/useEvents";

const HomePage = () => {
  const [filter, setFilter] = useState({ page: 1, limit: 9, sortBy: "startDate" });
  const [selected, setSelected] = useState(null);
  const { data, isLoading } = useEvents(filter);

  const stats = useMemo(() => {
    const events = data?.data || [];
    return {
      events: events.length,
      trending: events.filter((e) => e.isTrending).length,
      categories: new Set(events.map((e) => e.category)).size,
      rsvp: events.reduce((acc, e) => acc + (e.confirmedCount || 0), 0)
    };
  }, [data]);

  const onRsvp = async (event) => {
    try {
      const res = await api.post(`/rsvp/${event._id}`);
      toast.success(res.data.message || "RSVP success");
    } catch (error) {
      toast.error(error?.response?.data?.message || "RSVP failed");
    }
  };

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1 style={{ fontSize: "2.3rem" }}>Campus events, beautifully organized.</h1>
          <p style={{ opacity: 0.9 }}>Plan, discover, RSVP, and track university life in one place.</p>
        </div>
      </section>

      <main className="container" style={{ padding: "1.2rem 0 2rem" }}>
        <div className="stats-row">
          {[ ["Total Events", stats.events], ["Trending", stats.trending], ["Categories", stats.categories], ["RSVPs", stats.rsvp] ].map(([k,v]) => (
            <div key={k} className="card" style={{ padding: "0.9rem" }}><div style={{ color: "var(--muted)", fontSize: 13 }}>{k}</div><div style={{ fontSize: 25, fontWeight: 700 }}>{v}</div></div>
          ))}
        </div>

        <div style={{ marginTop: "1rem" }}>
          <FilterBar value={filter} onChange={setFilter} />
          {isLoading ? <p>Loading events...</p> : (
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
              {(data?.data || []).map((event) => (
                <EventCard key={event._id} event={event} onRsvp={onRsvp} />
              ))}
            </div>
          )}
        </div>
      </main>

      <EventModal event={selected} onClose={() => setSelected(null)} onRsvp={onRsvp} />
    </>
  );
};

export default HomePage;
