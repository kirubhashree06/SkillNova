import React from 'react';
import { FiInbox } from 'react-icons/fi';

export default function EmptyState({
  icon: Icon = FiInbox,
  title = 'Nothing here yet',
  description = '',
  action = null,
}) {
  return (
    <div className="glass-card sn-empty-state" role="status">
      <div className="sn-empty-state-icon" aria-hidden="true">
        <Icon />
      </div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="sn-empty-state-action">{action}</div>}
    </div>
  );
}
