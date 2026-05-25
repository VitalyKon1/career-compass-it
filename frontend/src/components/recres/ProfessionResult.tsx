import React from 'react';
import { ProfessionCard } from './ProfessionCard';
import { HowItWorks } from './HowItWorks';
import type { ProfessionResult } from '../../types/profession';

interface ProfessionsResultProps {
  results: ProfessionResult[];
}

export const ProfessionsResult: React.FC<ProfessionsResultProps> = ({ results }) => (
  <main className="inner-main flex flex-col gap-12">
    <div className="section-heading flex flex-col gap-2">
      <h1 className="text-4xl font-bold text-white">Твои профессии</h1>
      <p className="text-gray-400 text-base">
        На основе ответов система подобрала{' '}
        <span className="accent font-medium">
          {results.length}{' '}
          {results.length === 1 ? 'наиболее подходящее направление' : 'наиболее подходящих направления'}
        </span>
      </p>
    </div>

    <div className="recommend-carousel">
      {results.map((result, i) => (
        <div className="carousel-slot" key={result.profession.id}>
          <ProfessionCard
            profession={result.profession}
            confidence={result.confidence}
            index={i}
          />
        </div>
      ))}
    </div>

    <HowItWorks />
  </main>
);
