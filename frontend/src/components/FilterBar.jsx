import React from "react";

const FilterBar = ({ value, onChange }) => {
  const set = (key, val) => onChange({ ...value, [key]: val });
  const submit = (e) => {
    e.preventDefault();
    onChange({ ...value, page: 1, selectedDate: value.fromDate || "" });
  };

  return (
    <form onSubmit={submit} className="card" style={{ padding: "0.9rem", marginBottom: "1rem", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: "0.7rem" }}>
      <input className="input" placeholder="Search events" value={value.keyword || ""} onChange={(e) => set("keyword", e.target.value)} />
      <select value={value.category || ""} onChange={(e) => set("category", e.target.value)}>
        <option value="">All categories</option>
        <option value="seminar">Seminar</option>
        <option value="workshop">Workshop</option>
        <option value="cultural">Cultural</option>
        <option value="sports">Sports</option>
        <option value="tech">Tech</option>
        <option value="social">Social</option>
      </select>
      <input type="date" value={value.fromDate || ""} onChange={(e) => set("fromDate", e.target.value)} />
      <select value={value.sortBy || "startDate"} onChange={(e) => set("sortBy", e.target.value)}>
        <option value="startDate">Date</option>
        <option value="createdAt">Newest</option>
        <option value="title">Title</option>
      </select>
      <button type="submit" className="btn btn-secondary">Apply</button>
    </form>
  );
};

export default FilterBar;
