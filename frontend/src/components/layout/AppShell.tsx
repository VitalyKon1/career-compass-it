import React from 'react';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="app-shell">
    <div className="aurora-bg" aria-hidden="true" />
    <div className="app-content">{children}</div>
  </div>
);
