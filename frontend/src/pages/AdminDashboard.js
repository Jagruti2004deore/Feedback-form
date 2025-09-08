// frontend/src/pages/AdminDashboard.js
import React, { useEffect, useMemo, useState } from "react";
import {
  fetchFeedbacks,
  fetchFeedbackStats,
  fetchAllEvents,
  updateEvent,
  createEvent,
  deleteEvent,
} from "../services/api";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Pie } from "react-chartjs-2";
import Papa from "papaparse";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function AdminDashboard() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [category, setCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(50);

  // --- New Event State ---
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    venue: "",
    organizer: "",
    capacity: "",
    registrationUrl: "",
  });

  const loadAll = async () => {
    try {
      const fRes = await fetchFeedbacks({ page, limit, category, startDate, endDate });
      setFeedbacks(fRes.data?.feedbacks || []);

      const sRes = await fetchFeedbackStats();
      setStats(sRes.data?.stats || null);

      const eRes = await fetchAllEvents();
      setEvents(eRes.data?.events || []);
    } catch (err) {
      console.error(err);
      alert("❌ Failed to load admin data (check token/permissions)");
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line
  }, [page, category, startDate, endDate]);

  // 🎨 Pie chart with different colors
  const pieData = useMemo(() => {
    if (!stats) return { labels: [], datasets: [{ data: [] }] };
    const labels = stats.categoryDistribution.map((s) => s._id);
    const data = stats.categoryDistribution.map((s) => s.count);

    const backgroundColors = [
      "#FF6384",
      "#36A2EB",
      "#FFCE56",
      "#4BC0C0",
      "#9966FF",
      "#FF9F40",
      "#66FF66",
      "#FF66CC",
    ];

    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: labels.map((_, i) => backgroundColors[i % backgroundColors.length]),
          borderWidth: 1,
        },
      ],
    };
  }, [stats]);

  const exportCSV = () => {
    const rows = feedbacks.map((f) => ({
      name: f.name,
      email: f.email,
      category: f.category,
      rating: f.rating,
      feedback: f.feedback,
      createdAt: new Date(f.createdAt).toLocaleString(),
    }));
    const csv = Papa.unparse(rows);
    saveAs(new Blob([csv], { type: "text/csv;charset=utf-8;" }), "feedbacks.csv");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text("Feedbacks", 10, 10);
    let y = 18;
    feedbacks.forEach((f, idx) => {
      const text = `${idx + 1}. ${f.name} | ${f.email} | ${f.category} | ${f.rating}`;
      doc.text(text, 10, y);
      y += 6;
      const fb =
        f.feedback.length > 120 ? f.feedback.slice(0, 120) + "..." : f.feedback;
      doc.text(`   ${fb}`, 10, y);
      y += 8;
      if (y > 270) {
        doc.addPage();
        y = 10;
      }
    });
    doc.save("feedbacks.pdf");
  };

  // --- Event Handlers ---
  const handleEventUpdate = async (evId, formValues) => {
    try {
      await updateEvent(evId, formValues);
      alert(" Event updated");
      loadAll();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Failed to update event");
    }
  };

  const handleDeleteEvent = async (evId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await deleteEvent(evId);
      alert(" Event deleted");
      loadAll();
    } catch (err) {
      console.error(err);
      alert("Failed to delete event");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewEvent((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    const payload = {
      title: newEvent.title.trim(),
      description: newEvent.description.trim(),
      venue: newEvent.venue.trim(),
      organizer: newEvent.organizer.trim(),
      date: newEvent.date ? new Date(newEvent.date).toISOString() : null,
      time: newEvent.time,
      capacity: newEvent.capacity ? Number(newEvent.capacity) : undefined,
      registrationUrl: newEvent.registrationUrl || undefined,
    };

    try {
      const res = await createEvent(payload);
      alert(`✅ Event created: ${res.data.event.title}`);
      setNewEvent({
        title: "",
        description: "",
        date: "",
        time: "",
        venue: "",
        organizer: "",
        capacity: "",
        registrationUrl: "",
      });
      loadAll();
    } catch (err) {
      console.error("❌ Create event error:", err.response?.data || err.message);
      alert(
        "Failed to create event: " +
          (err.response?.data?.error || "Validation error")
      );
    }
  };

  return (
    <div>
      <h3>Admin Dashboard</h3>

      {/* Filters + CSV/PDF */}
      <div className="card p-3 mb-3">
        <div className="d-flex gap-2 flex-wrap">
          <select
            className="form-select w-auto"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {(stats?.categoryDistribution || []).map((c) => (
              <option key={c._id} value={c._id}>
                {c._id}
              </option>
            ))}
          </select>
          <input
            type="date"
            className="form-control w-auto"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <input
            type="date"
            className="form-control w-auto"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <button className="btn btn-outline-secondary" onClick={() => setPage(1)}>
            Apply
          </button>
          <button className="btn btn-outline-secondary" onClick={exportCSV}>
            Export CSV
          </button>
          <button className="btn btn-outline-secondary" onClick={exportPDF}>
            Export PDF
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="row mb-3">
        <div className="col-md-4">
          <h5>Category distribution</h5>
          <div className="card p-3">
            <Pie data={pieData} />
            <div className="mt-2">
              <small>Total feedbacks: {stats?.total ?? 0}</small>
              <br />
              <small>
                Average rating: {Number(stats?.averageRating || 0).toFixed(2)}
              </small>
            </div>
          </div>
        </div>

        <div className="col-md-8">
          <h5>Feedbacks </h5>
          <div className="card p-3 mb-3">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Category</th>
                  <th>Rating</th>
                  <th>Feedback</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {feedbacks.map((f) => (
                  <tr key={f._id}>
                    <td>{f.name}</td>
                    <td>{f.email}</td>
                    <td>{f.category}</td>
                    <td>{f.rating}</td>
                    <td
                      style={{ maxWidth: "300px", whiteSpace: "pre-wrap" }}
                    >
                      {f.feedback}
                    </td>
                    <td>{new Date(f.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* --- Manage Events Section --- */}
      <h5>Manage Events</h5>

      <div className="card p-3 mb-3">
        <h6>Create Event</h6>
        <form onSubmit={handleCreateEvent} className="row g-2">
          <div className="col-md-3">
            <input
              type="text"
              name="title"
              placeholder="Title"
              value={newEvent.title}
              onChange={handleChange}
              required
              className="form-control"
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              name="venue"
              placeholder="Venue"
              value={newEvent.venue}
              onChange={handleChange}
              required
              className="form-control"
            />
          </div>
          <div className="col-md-3">
            <input
              type="date"
              name="date"
              value={newEvent.date}
              onChange={handleChange}
              required
              className="form-control"
            />
          </div>
          <div className="col-md-3">
            <input
              type="time"
              name="time"
              value={newEvent.time}
              onChange={handleChange}
              required
              className="form-control"
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              name="organizer"
              placeholder="Organizer"
              value={newEvent.organizer}
              onChange={handleChange}
              required
              className="form-control"
            />
          </div>
          <div className="col-md-3">
            <input
              type="number"
              name="capacity"
              placeholder="Capacity"
              value={newEvent.capacity}
              onChange={handleChange}
              className="form-control"
            />
          </div>
          <div className="col-md-3">
            <input
              type="url"
              name="registrationUrl"
              placeholder="Registration URL"
              value={newEvent.registrationUrl}
              onChange={handleChange}
              className="form-control"
            />
          </div>
          <div className="col-md-12">
            <textarea
              name="description"
              placeholder="Description"
              value={newEvent.description}
              onChange={handleChange}
              required
              className="form-control"
            />
          </div>
          <div className="col-md-3 d-grid">
            <button type="submit" className="btn btn-primary">
              Create Event
            </button>
          </div>
        </form>
      </div>

      {/* Existing Events List */}
      <div className="card p-3 mb-3">
        <h6>All Events</h6>
        <div className="list-group">
          {events.map((ev) => (
            <div key={ev._id} className="list-group-item d-flex justify-content-between align-items-center">
              <div>
                <strong>{ev.title}</strong> -{" "}
                {new Date(ev.date).toLocaleString()} | {ev.venue}
              </div>
              <div>
                <button
                  className="btn btn-sm btn-warning me-2"
                  onClick={() =>
                    handleEventUpdate(ev._id, { title: ev.title + " (Updated)" })
                  }
                >
                  Update
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDeleteEvent(ev._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
