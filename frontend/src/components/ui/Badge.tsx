import React from 'react';

export const Badge: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <span className="hero-badge">
      <span className="hero-dot animate-pulse" />
      {children}
    </span>
  );
};
