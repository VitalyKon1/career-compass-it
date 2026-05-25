import React from 'react';

interface StepProgressDotsProps {
  totalSteps: number;
  currentStepIndex: number;
  answeredIndices: Set<number>;
}

export const StepProgressDots: React.FC<StepProgressDotsProps> = ({
  totalSteps,
  currentStepIndex,
  answeredIndices,
}) => {
  return (
    <div className="step-dots">
      {Array.from({ length: totalSteps }).map((_, idx) => {
        const isActive = idx === currentStepIndex;
        const isAnswered = answeredIndices.has(idx);

        return (
          <React.Fragment key={idx}>
            <div
              className={`step-dot
                ${isAnswered
                  ? 'done'
                  : isActive
                    ? 'active'
                    : ''
                }`}
            >
              {isAnswered ? '✓' : idx + 1}
            </div>
            {idx < totalSteps - 1 && (
              <div className={`step-connector ${isAnswered ? 'done' : ''}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
