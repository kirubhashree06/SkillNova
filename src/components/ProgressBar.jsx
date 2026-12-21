import React from 'react';

export default function ProgressBar({
  value = 0,
  label,
  showPercent = true,
  size = 'md',
  className = '',
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div className={`progress-wrap ${className}`}>
      {(label || showPercent) && (
        <div className="progress-header">
          <span>{label || 'Progress'}</span>
          {showPercent && <span className="progress-value">{clamped}%</span>}
        </div>
      )}
      <div
        className={`progress-track ${size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : ''}`}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="progress-fill" style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}
