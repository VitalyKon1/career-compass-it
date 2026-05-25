import React from 'react';
import type { ProgressResponse } from '../../types/user';

interface ProgressOverviewProps {
  progress: ProgressResponse[];
}

export const ProgressOverview: React.FC<ProgressOverviewProps> = ({ progress }) => {
  const completedCount = progress.filter((item) => item.is_completed).length;
  const trackedCount = progress.length;
  const startedDirections = new Set(progress.map((item) => item.profession_id)).size;
  const percent = trackedCount > 0 ? Math.round((completedCount / trackedCount) * 100) : 0;

  return (
    <section className="progress-overview glass-panel">
      <div
        className="progress-ring"
        style={{
          background: `conic-gradient(var(--success) ${percent}%, rgba(255,255,255,0.08) ${percent}% 100%)`,
        }}
      >
        <span className="progress-ring-value">{percent}%</span>
      </div>

      <div className="w-full">
        <h2 className="profile-card-title mb-1">Прогресс обучения</h2>
        <p className="text-gray-400 text-sm">
          Выполнение тем, которые уже появились в твоём личном треке.
        </p>
        <div className="progress-summary-cards">
          <div className="progress-summary-card">
            <strong>{completedCount}</strong>
            <span>тем завершено</span>
          </div>
          <div className="progress-summary-card">
            <strong>{trackedCount}</strong>
            <span>тем в прогрессе</span>
          </div>
          <div className="progress-summary-card">
            <strong>{startedDirections}</strong>
            <span>направлений</span>
          </div>
        </div>
      </div>
    </section>
  );
};
