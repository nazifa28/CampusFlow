import React from "react";
import { useParams } from "react-router-dom";
import EventCard from "../components/EventCard";
import { useEvents } from "../hooks/useEvents";

const themes = {
  cultural: {
    title: "Cultural Events",
    subtitle: "Colorful performances, heritage, language, and BRACU spirit.",
    bg: "linear-gradient(120deg,#006a4e,#f42a41,#f2c94c)"
  },
  workshop: { title: "Workshop Events", subtitle: "Hands-on sessions to build practical skills.", bg: "linear-gradient(120deg,#0f2027,#2c5364)" },
  seminar: { title: "Seminar Events", subtitle: "Talks and discussions with experts and faculty.", bg: "linear-gradient(120deg,#3e54ac,#655dbb)" },
  sports: { title: "Sports Events", subtitle: "Competitive energy and team spirit across campus.", bg: "linear-gradient(120deg,#134e5e,#71b280)" },
  tech: { title: "Tech Events", subtitle: "Innovation, coding, AI, and product thinking.", bg: "linear-gradient(120deg,#141e30,#243b55)" },
  social: { title: "Social Events", subtitle: "Community-building and student engagement activities.", bg: "linear-gradient(120deg,#3a1c71,#d76d77)" }
};

const CategoryPage = () => {
  const { category } = useParams();
  const theme = themes[category] || themes.seminar;
  const { data } = useEvents({ category, sortBy: "startDate", limit: 30 });

  return (
    <div>
      <section style={{ background: theme.bg, color: "#fff", padding: "3rem 0" }}>
        <div className="container">
          <h1>{theme.title}</h1>
          <p style={{ opacity: 0.95 }}>{theme.subtitle}</p>
        </div>
      </section>
      <main className="container" style={{ padding: "1.2rem 0 2rem" }}>
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {(data?.data || []).map((event) => <EventCard key={event._id} event={event} />)}
        </div>
      </main>
    </div>
  );
};

export default CategoryPage;
