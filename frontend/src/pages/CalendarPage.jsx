import React, { useMemo, useState } from "react";
import { useEvents } from "../hooks/useEvents";
import EventModal from "../components/EventModal";

const CalendarPage = () => {
  const [date, setDate] = useState(new Date());
  const [selected, setSelected] = useState(null);
  const { data } = useEvents({ limit: 200 });

  const days = useMemo(() => {
    const y = date.getFullYear();
    const m = date.getMonth();
    const first = new Date(y, m, 1).getDay();
    const total = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < first; i += 1) cells.push(null);
    for (let d = 1; d <= total; d += 1) cells.push(new Date(y, m, d));
    return cells;
  }, [date]);

  const events = data?.data || [];

  const eventsOnDate = (cellDate) =>
    events.filter((e) => {
      const ed = new Date(e.startDate);
      return ed.getFullYear() === cellDate.getFullYear() && ed.getMonth() === cellDate.getMonth() && ed.getDate() === cellDate.getDate();
    });

  return (
    <div className="container" style={{ padding: "1.2rem 0 2rem" }}>
      <div className="card" style={{ padding: "1rem" }}>
        <h2>{date.toLocaleString("default", { month: "long" })} {date.getFullYear()}</h2>
        <div className="grid" style={{ gridTemplateColumns: "repeat(7, 1fr)", marginTop: "1rem" }}>
          {days.map((d, i) => (
            <div key={i} className="card" style={{ minHeight: 100, padding: "0.4rem" }}>
              <strong>{d ? d.getDate() : ""}</strong>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 6 }}>
                {d && eventsOnDate(d).slice(0, 4).map((ev) => (
                  <button type="button" key={ev._id} onClick={() => setSelected(ev)} title={ev.title} style={{ width: 10, height: 10, borderRadius: 99, border: 0, cursor: "pointer", background: "var(--accent)" }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <EventModal event={selected} onClose={() => setSelected(null)} />
    </div>
  );
};

export default CalendarPage;
