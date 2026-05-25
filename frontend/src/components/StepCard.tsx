import React from 'react';

interface StepCardProps {
  icon: string;
  title: string;
  description: string;
  stepNumber: number;
}

export const StepCard: React.FC<StepCardProps> = ({ icon, title, description, stepNumber }) => {
  return (
    <div className="feature-card">
      <div>
        <div className="feature-icon">{icon}</div>
        <h3 className="feature-title">{title}</h3>
        <p className="feature-description">{description}</p>
      </div>
      <div className="feature-step">
        Шаг {stepNumber}
      </div>
    </div>
  );
};
