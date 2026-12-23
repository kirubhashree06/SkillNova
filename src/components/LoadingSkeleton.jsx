import React from 'react';

export default function LoadingSkeleton({ rows = 3, height = 18, className = '' }) {
  return (
    <div
      className={`sn-skeleton-stack ${className}`}
      role="status"
      aria-live="polite"
      aria-label="Loading content"
    >
      {Array.from({ length: rows }, (_, idx) => (
        <div
          key={idx}
          className="sn-skeleton-line"
          style={{
            height: `${height}px`,
            width: idx === rows - 1 ? '68%' : '100%',
          }}
        />
      ))}
    </div>
  );
}
