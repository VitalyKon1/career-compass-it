import { createFileRoute, Link } from '@tanstack/react-router';
import { Header } from '../components/Header';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { StatCard } from '../components/StatCard';
import { StepCard } from '../components/StepCard';

export const Route = createFileRoute('/')({
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="page-shell">
      <Header />

      <main className="landing-main page-container">
        
        {/* HERO SECTION */}
        <div className="hero-section">
          <Badge>Выбери профессию прямо сейчас</Badge>
          
          <h1 className="hero-title">
            Найди свою профессию <br />
            <span className="hero-accent">
              в IT за 5 минут
            </span>
          </h1>
          
          <p className="hero-subtitle">
            Ответь на вопросы про навыки, интересы и приоритеты — получи 3 подходящих профессии и персональную дорожную карту на 12 месяцев
          </p>
          
          {/* Кнопки действий с роутингом */}
          <div className="hero-buttons">
            {/* TanStack Link для перехода на страницу опроса */}
            <Link to="/questionnaire">
              <Button variant="primary">
                Пройти опрос
              </Button>
            </Link>
            
            <Link to="/professions">
              <Button variant="secondary">
                Смотреть профессии
              </Button>
            </Link>
          </div>
        </div>

        {/* STATS SECTION */}
        <div className="stats-panel glass-panel">
          <StatCard value="12+" label="IT-профессий в базе" />
          <StatCard value="50+" label="Ресурсов для обучения" />
          <StatCard value="12" label="Месяцев план действий" />
          <StatCard value="5 мин" label="Длина опросника" />
        </div>

        {/* STEPS SECTION */}
        <div className="feature-grid">
          <StepCard 
            icon="📝"
            title="Умный опросник"
            description="5 блоков вопросов: навыки, интересы, приоритеты, время и опыт. Алгоритм учитывает реальный спрос рынка."
            stepNumber={1}
          />
          <StepCard 
            icon="🎯"
            title="3 профессии под тебя"
            description="Прозрачный алгоритм с объяснением — почему именно эти профессии подходят тебе по навыкам и интересам."
            stepNumber={2}
          />
          <StepCard 
            icon="🗺️"
            title="Дорожная карта на год"
            description="Что учить, в каком порядке, какие ресурсы использовать, в каких хакатонах участвовать и куда отправлять резюме."
            stepNumber={3}
          />
        </div>

      </main>
    </div>
  );
}
