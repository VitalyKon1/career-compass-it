import React from 'react';
import type { User } from '../../types/user';

interface ProfileHeroProps {
  user: User;
  completedCount: number;
  daysInIT: number;
}

function getInitials(name: string): string {
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}

export const ProfileHero: React.FC<ProfileHeroProps> = ({ user, completedCount, daysInIT }) => (
  <div className="profile-header glass-panel flex flex-col sm:flex-row items-start sm:items-center gap-6">
    {/* Avatar */}
    <div className="profile-avatar-large shrink-0">
      <span className="text-2xl font-bold">{getInitials(user.full_name)}</span>
    </div>

    {/* Info */}
    <div className="flex flex-col gap-1 flex-1">
      <h1 className="profile-name-display font-bold text-white">{user.full_name}</h1>
      <p className="text-gray-400 text-sm">{user.email}</p>
      <span className="profile-verified">Аккаунт подтверждён</span>
    </div>

    {/* Stats */}
    <div className="flex gap-3 shrink-0 flex-wrap">
      <StatPill value={completedCount} label="тем завершено" />
      <StatPill value={daysInIT} label="дней в IT" />
    </div>
  </div>
);

function StatPill({ value, label }: { value: number; label: string }) {
  return (
    <div className="profile-stat flex flex-col items-center gap-1">
      <span className="profile-stat-value">{value}</span>
      <span className="text-xs text-gray-500">{label}</span>
    </div>
  );
}
