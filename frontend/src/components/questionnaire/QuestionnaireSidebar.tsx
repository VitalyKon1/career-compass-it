import React from 'react';

interface SidebarStep {
  label: string;
  icon: string;
}

interface SidebarProps {
  steps: SidebarStep[];
  currentStepIndex: number;
  answeredIndices: Set<number>;
  onStepClick: (index: number) => void;
  mobile?: boolean; // ← новый проп
}

export const QuestionnaireSidebar: React.FC<SidebarProps> = ({
  steps, currentStepIndex, answeredIndices, onStepClick, mobile = false,
}) => {
  const nav = (
    <nav className="flex flex-col gap-1">
      {steps.map((step, idx) => {
        const isActive = idx === currentStepIndex;
        const isCompleted = answeredIndices.has(idx);
        return (
          <button
            key={idx}
            onClick={() => onStepClick(idx)}
            className={`quiz-step ${isActive ? 'active' : ''}`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-base shrink-0">{step.icon}</span>
              {/* truncate вместо slice — CSS обрезает без переноса */}
              <span className="truncate">{step.label.replace('…', '')}</span>
            </div>
            {isCompleted && <span className="quiz-step-complete text-sm font-bold shrink-0 ml-2">✓</span>}
          </button>
        );
      })}
    </nav>
  );

  if (mobile) return nav; // ← для мобильного — просто nav без aside

  return (
    <aside className="quiz-sidebar glass-panel hidden lg:flex flex-col gap-3">
      <span className="quiz-sidebar-title">Разделы</span>
      {nav}
    </aside>
  );
};
