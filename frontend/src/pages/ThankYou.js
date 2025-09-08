// src/pages/ThankYou.js
import React from 'react';
import QRCode from 'qrcode.react';
import { useNavigate } from 'react-router-dom';

export default function ThankYou() {
  const nav = useNavigate();
  const site = window.location.origin + '/events'; // QR points to /events landing page
  return (
    <div className="text-center card p-4">
      <h3>Thank you for giving feedback.</h3>
      <p>Scan this QR to view upcoming events </p>
      <div className="d-inline-block bg-white p-3 rounded">
        <QRCode value={site} size={210} />
      </div>
      <div className="mt-3">
        <button className="btn btn-link" onClick={() => nav('/events')}>View events</button>
      </div>
    </div>
  );
}
