import { createFileRoute } from '@tanstack/react-router';
import { Header } from '../../components/Header';
import { ProfessionCard } from '../../components/recres/ProfessionCard';
import authFetch from '../../utils/api';
import type { Profession } from '../../types/profession';
import type { ProgressResponse } from '../../types/user';
import type { RoadmapPhase } from '../../types/roadmap';

interface LoaderData {
  professions: Profession[];
  progress: ProgressResponse[];
  counts: Record<number, number>;
}

// ─── Route ────────────────────────────────────────────────────────────────────

export const Route = createFileRoute('/professions/')({
  loader: async ({ context }): Promise<LoaderData> => {
    const profResponse = await fetch('/api/professions/');
    if (!profResponse.ok) throw new Error(`Не удалось загрузить профессии (${profResponse.status})`);
    const data: { professions: Profession[] } = await profResponse.json();

    let progress: ProgressResponse[] = [];
    let professionTopicCounts: Record<number, number> = {};

    if (context.auth?.isAuthenticated) {
      try {
        const progResponse = await authFetch('/api/roadmap/progress');
        if (progResponse.ok) progress = await progResponse.json();

        // Уникальные profession_id из прогресса
        const professionIdsWithProgress = [...new Set(progress.map((p) => p.profession_id))];

        // Загружаем роадмапы параллельно только для профессий с прогрессом
        const roadmapResults = await Promise.all(
          professionIdsWithProgress.map(async (id) => {
            const res = await authFetch(`/api/roadmap/${id}`);
            if (!res.ok) return { id, total: 0 };
            const phases: RoadmapPhase[] = await res.json();
            const total = phases.flatMap((p) => p.topics).length;
            return { id, total };
          })
        );

        professionTopicCounts = Object.fromEntries(
          roadmapResults.map(({ id, total }) => [id, total])
        );
        console.log(professionTopicCounts)
      } catch { /* прогресс необязателен */ }
    }

    return { professions: data.professions, progress, counts: professionTopicCounts };
  },

  component: ProfessionsPage,
  pendingComponent: PendingState,
  errorComponent: ErrorState,
});

// ─── Page ─────────────────────────────────────────────────────────────────────

function ProfessionsPage() {
  const { professions, progress, counts } = Route.useLoaderData();

  return (
    <div className="page-shell">
      <Header />
      <main className="inner-main flex flex-col gap-10">

        {/* Heading */}
        <div className="section-heading flex flex-col gap-2">
          <h1 className="text-4xl font-bold">Все профессии</h1>
          <p className="text-gray-400 text-base">
            <span className="accent font-medium">{professions.length}</span>{' '}
            {getProfessionsLabel(professions.length)} — выбери направление и начни учиться
          </p>
        </div>

        {/* Grid */}
{professions.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="profession-grid">
            {professions.map((profession) => {
              const total = counts[profession.id] ?? 0;
              const entries = progress.filter((p) => p.profession_id === profession.id);
              const prog = entries.length > 0 && total > 0
                ? {
                    done: entries.filter((p) => p.is_completed).length,
                    total,
                    percent: Math.round((entries.filter((p) => p.is_completed).length / total) * 100),
                  }
                : null;
 
              return (
                <ProfessionCard
                  key={profession.id}
                  profession={profession}
                  progress={prog}
                />
              );
            })}
          </div>
        )}


      </main>
    </div>
  );
}

// ─── Empty ────────────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/[0.08] flex items-center justify-center text-xl">
        🗂️
      </div>
      <p className="text-white font-medium">Профессии пока не добавлены</p>
      <p className="text-gray-500 text-sm">Загляни позже — каталог скоро пополнится</p>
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
        <p className="text-gray-400 text-sm">Загружаем профессии…</p>
      </div>
    </div>
  );
}

// ─── Error ────────────────────────────────────────────────────────────────────

function ErrorState({ error }: { error: Error }) {
  return (
    <div className="status-loading px-6">
      <div className="glass-panel rounded-3xl p-8 flex flex-col items-center gap-5 max-w-md text-center">
        <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-xl">
          ✦
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-white font-semibold text-lg">Не удалось загрузить профессии</h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            Попробуй обновить страницу. Если ошибка повторяется — зайди позже.
          </p>
        </div>
        {import.meta.env.DEV && (
          <pre className="w-full text-xs text-red-400/70 bg-white/5 border border-white/[0.06] p-4 rounded-xl text-left overflow-x-auto">
            {error.message}
          </pre>
        )}
        <button
          onClick={() => window.location.reload()}
          className="cc-button cc-button-primary"
        >
          Обновить страницу
        </button>
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getProfessionsLabel(count: number): string {
  if (count % 100 >= 11 && count % 100 <= 19) return 'профессий';
  switch (count % 10) {
    case 1: return 'профессия';
    case 2:
    case 3:
    case 4: return 'профессии';
    default: return 'профессий';
  }
}
