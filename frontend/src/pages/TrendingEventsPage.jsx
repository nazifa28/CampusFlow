import React from "react";
import EventCard from "../components/EventCard";
import { useQuery } from "@tanstack/react-query";
import api from "../api";

const TrendingEventsPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["trending-events"],
    queryFn: async () => (await api.get("/events/trending")).data
  });

  return (
    <div>
      <section style={{ background: "linear-gradient(120deg,#f2994a,#f2c94c)", color: "#1a1a2e", padding: "3rem 0" }}>
        <div className="container">
          <h1>Trending Events</h1>
          <p>Most popular events based on highest RSVP counts.</p>
        </div>
      </section>
      <main className="container" style={{ padding: "1.2rem 0 2rem" }}>
        {isLoading ? <p>Loading trending events...</p> : (
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
            {(data?.data || []).map((event) => <EventCard key={event._id} event={event} />)}
          </div>
        )}
      </main>
    </div>
  );
};

export default TrendingEventsPage;
