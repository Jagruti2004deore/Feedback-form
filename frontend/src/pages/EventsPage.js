import React, { useEffect, useState } from 'react';
import { fetchEvents } from '../services/api';

export default function EventsPage() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const res = await fetchEvents(); // now uses api.js wrapper
        setEvents(res.data?.events || []);
      } catch (err) {
        console.error('Error fetching events:', err);
        alert('Failed to load events.');
      }
    };
    loadEvents();
  }, []);

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">📅 Upcoming Events</h2>
      {events.length === 0 ? (
        <p className="text-center">No upcoming events</p>
      ) : (
        <div className="list-group">
          {events.map(event => (
            <div key={event._id} className="list-group-item">
              <h4>{event.title}</h4>
              <p>{event.description}</p>
              <p><strong>Date:</strong> {new Date(event.date).toLocaleString()}</p>
              <p><strong>Location:</strong> {event.venue}</p>
              <p><strong>Organizer:</strong> {event.organizer}</p>
              <p><strong>Status:</strong> {event.status}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
