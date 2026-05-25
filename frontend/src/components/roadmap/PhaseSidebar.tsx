import React from 'react';
import type { RoadmapPhase } from '../../types/roadmap';

interface PhaseSidebarProps {
  professionName: string;
  phases: RoadmapPhase[];
  activePhaseId: number;
  completedTopics: Set<number>;
  onPhaseClick: (id: number) => void;
}

export const PhaseSidebar: React.FC<PhaseSidebarProps> = ({
  professionName,
  phases,
  activePhaseId,
  completedTopics,
  onPhaseClick,
}) => (
  <aside className="phase-sidebar glass-panel flex flex-col gap-5">
    {/* Profession name */}
    <h1 className="phase-profession">{professionName}</h1>

    {/* Phase list */}
    <nav className="flex flex-col gap-1">
      {phases.map((phase, i) => {
        const isActive = phase.id === activePhaseId;
        const doneCount = phase.topics.filter((t) => completedTopics.has(t.id)).length;
        const total = phase.topics.length;
        const allDone = total > 0 && doneCount === total;

        return (
          <button
            key={phase.id}
            onClick={() => onPhaseClick(phase.id)}
            className={`phase-button ${isActive ? 'active' : ''}`}
          >
            <span
              className={`text-[10px] font-semibold tracking-[0.15em] uppercase ${
                isActive ? 'text-[#AFA9EC]' : 'text-gray-600'
              }`}
            >
              Фаза {i + 1}
            </span>
            <p
              className={`text-sm font-semibold mt-0.5 ${
                isActive ? 'text-white' : 'text-gray-400'
              }`}
            >
              {phase.title}
            </p>
            <p className={`text-xs mt-0.5 ${isActive ? 'text-[#AFA9EC]/70' : 'text-gray-600'}`}>
              {allDone ? '✓ Завершено' : `${doneCount} / ${total} топиков`}
            </p>
          </button>
        );
      })}
    </nav>
  </aside>
);
