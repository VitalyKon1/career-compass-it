import { useState } from 'react';
import { createFileRoute, redirect } from '@tanstack/react-router';
import { Header } from '../components/Header';
import { ProfileHero } from '../components/profile/ProfileHero';
import { FavoriteProfessions } from '../components/profile/FavoriteProfessions';
import type { ProfessionWithProgress } from '../components/profile/FavoriteProfessions';
import { ActivityBlock } from '../components/profile/ActivityBlock';
import { SettingsBlock } from '../components/profile/SettingsBlock';
import { ProgressOverview } from '../components/profile/ProgressOverview';
import type { User, ProgressResponse } from '../types/user';
import type { Profession } from '../types/profession';
import authFetch from '../utils/api';

// ─── Types ────────────────────────────────────────────────────────────────────

interface LoaderData {
  user: User;
  progress: ProgressResponse[];
  professionItems: ProfessionWithProgress[];
}

// ─── Route ────────────────────────────────────────────────────────────────────

export const Route = createFileRoute('/profile')({
  loader: async (): Promise<LoaderData> => {
    // Сначала проверяем авторизацию
    const userRes = await authFetch('/api/users/me');
    if (userRes.status === 401) throw redirect({ to: '/' });
    if (!userRes.ok) throw new Error(`Ошибка загрузки профиля (${userRes.status})`);
    const user: User = await userRes.json();

    // Параллельно грузим прогресс и профессии
    const [progressRes, professionsRes] = await Promise.all([
      authFetch('/api/roadmap/progress'),
      authFetch('/api/professions/'),
    ]);

    const progress: ProgressResponse[] = progressRes.ok ? await progressRes.json() : [];
    const { professions }: { professions: Profession[] } = professionsRes.ok
      ? await professionsRes.json()
      : { professions: [] };

    // Считаем завершённые темы по каждой профессии
    const countByProfession = progress
      .filter((p) => p.is_completed)
      .reduce<Record<number, number>>((acc, p) => {
        acc[p.profession_id] = (acc[p.profession_id] ?? 0) + 1;
        return acc;
      }, {});

    // Только профессии где есть прогресс, сортируем по кол-ву завершённых тем
    const professionItems: ProfessionWithProgress[] = professions
      .filter((p) => (countByProfession[p.id] ?? 0) > 0)
      .map((p) => ({ profession: p, completedCount: countByProfession[p.id] ?? 0 }))
      .sort((a, b) => b.completedCount - a.completedCount);

    return { user, progress, professionItems };
  },

  component: ProfilePage,
  pendingComponent: PendingState,
  errorComponent: ErrorState,
});

// ─── Page ─────────────────────────────────────────────────────────────────────

function ProfilePage() {
  const { user: initialUser, progress, professionItems } = Route.useLoaderData();
  const [user, setUser] = useState(initialUser);

  const completedCount = progress.filter((p) => p.is_completed).length;
  const daysInIT = Math.floor(
    (Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="page-shell">
      <Header />

      <main className="profile-main">
        {/* Hero */}
        <ProfileHero user={user} completedCount={completedCount} daysInIT={daysInIT} />
        <ProgressOverview progress={progress} />

        {/* Two-column grid */}
        <div className="profile-grid">
          {/* Left column */}
          <div className="flex flex-col gap-6">
            <FavoriteProfessions items={professionItems} />
            <ActivityBlock progress={progress} createdAt={user.created_at} />
          </div>

          {/* Right column */}
          <div>
            <SettingsBlock
              user={user}
              onUserUpdate={(updated) => setUser((prev) => ({ ...prev, ...updated }))}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

// ─── Pending ──────────────────────────────────────────────────────────────────

function PendingState() {
  return (
    <div className="status-loading">
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full bg-[#AFA9EC] animate-bounce"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
        <p className="text-gray-400 text-sm">Загружаем профиль…</p>
      </div>
    </div>
  );
}

// ─── Error ────────────────────────────────────────────────────────────────────

function ErrorState({ error }: { error: Error }) {
  return (
    <div className="status-loading px-6">
      <div className="glass-panel rounded-3xl p-8 flex flex-col items-center gap-4 max-w-sm text-center">
        <p className="text-white font-semibold">Не удалось загрузить профиль</p>
        <p className="text-gray-500 text-sm">{error.message}</p>
        <button
          onClick={() => window.location.reload()}
          className="cc-button cc-button-primary"
        >
          Обновить
        </button>
      </div>
    </div>
  );
}
