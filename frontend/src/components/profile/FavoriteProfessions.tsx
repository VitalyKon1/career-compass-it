import React from 'react';
import { Link } from '@tanstack/react-router';
import type { Profession } from '../../types/profession';

export interface ProfessionWithProgress {
  profession: Profession;
  completedCount: number;
}

interface FavoriteProfessionsProps {
  items: ProfessionWithProgress[];
}

function getInitials(name: string): string {
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}

export const FavoriteProfessions: React.FC<FavoriteProfessionsProps> = ({ items }) => (
  <div className="profile-card glass-panel flex flex-col gap-5">
    <h2 className="profile-card-title">
      <span className="text-[#AFA9EC]">☆</span> Избранные профессии
    </h2>

    {items.length === 0 ? (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <p className="text-gray-500 text-sm">Ты ещё не начал изучение ни одной профессии</p>
        <Link
          to="/professions"
          className="text-sm text-[#AFA9EC] hover:text-white transition-colors"
        >
          Выбрать профессию
        </Link>
      </div>
    ) : (
      <div className="flex flex-col gap-2">
        {items.map(({ profession, completedCount }) => (
          <Link
            key={profession.id}
            to="/roadmap/$professionid"
            params={{ professionid: String(profession.id) }}
          className="favorite-item flex items-center gap-4"
          >
            {/* Avatar */}
            <div className="w-10 h-10 rounded-xl bg-[#534AB7]/15 border border-[#AFA9EC]/25 flex items-center justify-center text-xs font-bold text-[#AFA9EC] shrink-0">
              {getInitials(profession.name)}
            </div>

            {/* Name + progress */}
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{profession.name}</p>
              <p className="text-gray-500 text-xs">{completedCount} тем завершено</p>
            </div>

          </Link>
        ))}
      </div>
    )}
  </div>
);
