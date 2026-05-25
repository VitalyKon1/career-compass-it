import React from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '../ui/Button';
import type { Profession } from '../../types/profession';

// ─── Style maps ───────────────────────────────────────────────────────────────

type Rank = 'first' | 'second' | 'third';

const rankStyles: Record<Rank, { label: string; badge: string; bar: string; text: string }> = {
  first: {
    label: 'Идеальный выбор',
    badge: 'bg-[#534AB7]/20 text-[#AFA9EC] border border-[#AFA9EC]/30',
    bar:   'bg-gradient-to-r from-[#534AB7] to-[#AFA9EC]',
    text:  'text-[#AFA9EC]',
  },
  second: {
    label: 'Отличный вариант',
    badge: 'bg-[#BA7517]/10 text-amber-400 border border-[#BA7517]/30',
    bar:   'bg-[#BA7517]',
    text:  'text-amber-400',
  },
  third: {
    label: 'Тоже интересно',
    badge: 'bg-white/5 text-gray-400 border border-white/10',
    bar:   'bg-gray-500',
    text:  'text-gray-400',
  },
};

const getRank = (index: number): Rank => {
  if (index === 0) return 'first';
  if (index === 1) return 'second';
  return 'third';
};

const parseTags = (raw: string): string[] =>
  raw.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 4);

// ─── Component ────────────────────────────────────────────────────────────────
 
interface ProfessionProgress {
  done: number;
  total: number;
  percent: number;
}


interface ProfessionCardProps {
  profession: Profession;
  // Опционально — только на странице рекомендаций
  confidence?: number;  // 0.0 – 1.0
  index?: number;       // для бейджа и цвета
  progress?: ProfessionProgress | null;
}

export const ProfessionCard: React.FC<ProfessionCardProps> = ({
  profession,
  confidence,
  index = 0,
  progress = null
}) => {
  const hasMatch = confidence !== undefined;
  const styles = rankStyles[getRank(index)];
  const tags = parseTags(profession.tags);
  const matchPercent = hasMatch ? Math.round(confidence * 100) : null;

  return (
    <div
      className="profession-card"
    >
      {/* Badge — только с confidence */}
      {hasMatch && (
        <span className={`profession-badge ${styles.badge}`}>
          {styles.label}
        </span>
      )}

      {/* Title */}
      <h3 className="profession-name">
        {profession.name}
      </h3>

      {/* Description */}
      <p className="text-gray-400 text-sm leading-relaxed flex-1">
        {profession.description}
      </p>

      {/* Skill tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="skill-tag"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Match bar — только с confidence */}
      {hasMatch && matchPercent !== null && (
        <div className="flex items-center gap-3">
          <div className="match-track flex-1">
            <div
              className={`h-full rounded-full transition-all duration-700 ${styles.bar}`}
              style={{ width: `${matchPercent}%` }}
            />
          </div>
          <span className={`text-sm font-semibold tabular-nums ${styles.text}`}>
            {matchPercent}%
          </span>
        </div>
      )}

      {/* Progress bar — если есть прогресс пользователя */}
      {progress !== null && progress.done !== 0 && (
        <div className="flex flex-col gap-1.5 pt-1 border-t border-white/[0.06]">
          <div className="flex justify-between items-center text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
              Прогресс обучения
            </span>
            <span className="tabular-nums">
              {progress.done} / {progress.total}
              {progress.percent === 100 && (
                <span className="ml-1.5 text-emerald-400 font-semibold">✓ Завершено</span>
              )}
            </span>
          </div>
          <div className="progress-track">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                progress.percent === 100 ? 'bg-emerald-500' : 'bg-[#534AB7]'
              }`}
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="mt-auto flex gap-3 pt-1">
        <Link
          to="/roadmap/$professionid"
          params={{ professionid: String(profession.id) }}
          className="flex-1"
        >
          <Button variant="primary" className="w-full px-3 py-2 text-xs">
            {progress !== null && progress.done !== 0 ? 'Продолжить обучение' : 'Начать обучение'}
          </Button>
        </Link>
        <Link
          to="/professions/$professionid/market"
          params={{ professionid: String(profession.id) }}
          className="flex-1"
        >
          <Button variant="secondary" className="w-full px-3 py-2 text-xs">
            Рынок профессии
          </Button>
        </Link>
      </div>
    </div>
  );
};
