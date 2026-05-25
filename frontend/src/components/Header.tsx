import React, { useState } from 'react';
import { Link, useRouteContext } from '@tanstack/react-router';
import { Button } from './ui/Button';
import { AuthModal } from './AuthModal';

function getInitials(name: string): string {
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}

export const Header: React.FC = () => {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');

  const { auth } = useRouteContext({ from: '__root__' });

  const openAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.location.assign('/');
  };

  return (
    <header className="site-header">
      {/* Logo */}
      <Link to="/" className="site-logo">
        <span className="logo-mark">✦</span> Карьерный компас
      </Link>

      {/* Nav — only when authenticated */}
      {auth.isAuthenticated && (
        <nav className="site-nav">
          <Link to="/questionnaire" activeProps={{ className: 'is-active' }}>Опросник</Link>
          <Link to="/professions" activeProps={{ className: 'is-active' }}>Профессии</Link>
          <Link to="/profile" activeProps={{ className: 'is-active' }}>Прогресс</Link>
        </nav>
      )}

      {/* Right side */}
      <div className="site-actions">
        {auth.isAuthenticated ? (
          <>
            <Link
              to="/profile"
              className="profile-chip"
            >
              <div className="profile-avatar">
                {auth.user ? getInitials(auth.user.full_name) : 'U'}
              </div>
              <span>Мой профиль</span>
            </Link>
            <Button variant="outline" className="logout-button" onClick={logout}>
              Выйти
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={() => openAuth('login')}>
              Войти
            </Button>
            <Button variant="primary" onClick={() => openAuth('register')}>
              Зарегистрироваться
            </Button>
          </>
        )}
      </div>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        mode={authMode}
        onModeChange={setAuthMode}
        showOAuth={false}
      />
    </header>
  );
};
