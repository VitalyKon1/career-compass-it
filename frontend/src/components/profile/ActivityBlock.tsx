import React from 'react';
import type { ProgressResponse } from '../../types/user';

interface ActivityBlockProps {
  progress: ProgressResponse[];
  createdAt: string;
}

export const ActivityBlock: React.FC<ActivityBlockProps> = ({ progress, createdAt }) => {
  const completed = progress.filter((p) => p.is_completed);

  // Последняя активность
  const lastActivity = completed.length > 0
    ? completed.reduce((latest, p) =>
        new Date(p.updated_at) > new Date(latest.updated_at) ? p : latest
      ).updated_at
    : null;

  // Дата регистрации
  const registeredDate = new Date(createdAt).toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  const lastActivityDate = lastActivity
    ? new Date(lastActivity).toLocaleDateString('ru-RU', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : null;

  return (
    <div className="profile-card glass-panel flex flex-col gap-5">
      <h2 className="profile-card-title">
        <span className="text-[#AFA9EC]">◎</span> Достижения и активность
      </h2>

      <div className="flex flex-col gap-3">
        <ActivityRow label="Дата регистрации" value={registeredDate} />
        <ActivityRow
          label="Последняя активность"
          value={lastActivityDate ?? 'Ещё не начинал'}
        />
        <ActivityRow
          label="Всего тем завершено"
          value={String(completed.length)}
          highlight={completed.length > 0}
        />
      </div>

      {completed.length > 0 && (
        <div className="achievement-list">
          <span className="achievement-pill">Первый шаг</span>
          {completed.length >= 3 && <span className="achievement-pill">Темп набран</span>}
          {completed.length >= 10 && <span className="achievement-pill">Уверенный трек</span>}
        </div>
      )}
    </div>
  );
};

function ActivityRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="activity-row flex items-center justify-between">
      <span className="text-gray-500 text-sm">{label}</span>
      <span className={`text-sm font-medium ${highlight ? 'text-[#AFA9EC]' : 'text-gray-300'}`}>
        {value}
      </span>
    </div>
  );
}
