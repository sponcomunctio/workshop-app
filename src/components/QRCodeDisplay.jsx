import React, { useEffect, useRef } from 'react';

// Simple QR code using a public API
export default function QRCodeDisplay({ value, size = 200 }) {
  const encodedValue = encodeURIComponent(value);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodedValue}&bgcolor=ffffff&color=1D4ED8&margin=10`;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="bg-white p-3 rounded-2xl shadow-sm border border-border">
        <img
          src={qrUrl}
          alt="QR Code"
          width={size}
          height={size}
          className="rounded-lg"
        />
      </div>
    </div>
  );
}