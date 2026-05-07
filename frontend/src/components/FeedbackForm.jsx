import React, { useState } from "react";
import toast from "react-hot-toast";
import api from "../api";

const FeedbackForm = ({ eventId }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/feedback/${eventId}`, { rating, comment });
      toast.success("Feedback submitted");
      setComment("");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not submit feedback");
    }
  };

  return (
    <form onSubmit={submit} className="card" style={{ padding: "1rem", marginTop: "1rem" }}>
      <h3 style={{ marginBottom: "0.7rem" }}>Post-event feedback</h3>
      <div style={{ marginBottom: "0.7rem" }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setRating(n)} style={{ border: 0, background: "transparent", fontSize: 22, cursor: "pointer" }}>
            {n <= rating ? "★" : "☆"}
          </button>
        ))}
      </div>
      <textarea rows={4} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your experience" />
      <button type="submit" className="btn btn-primary" style={{ marginTop: "0.7rem" }}>Submit</button>
    </form>
  );
};

export default FeedbackForm;
