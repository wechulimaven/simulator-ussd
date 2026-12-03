import React, { useState, useEffect } from 'react';
import HomePage from './pages/HomePage';
import DocumentationPage from './pages/Documentation';
import USSDEmulator from './pages/UssdEmulator';
import NotFoundPage from './pages/NotFoundPage';

const pageFromPath = (path) => {
  const normalized = path.replace(/\/+$/, '') || '/';
  if (normalized === '/') return 'home';
  const page = normalized.slice(1);
  if (page === 'emulator' || page === 'documentation') return page;
  return 'notFound';
};

function App() {
  const [currentPage, setCurrentPage] = useState('home');

  const navigateTo = (page) => {
    if (page === currentPage) return;
    window.history.pushState({}, '', page === 'home' ? '/' : `/${page}`);
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const sync = () => setCurrentPage(pageFromPath(window.location.pathname));
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {currentPage === 'home' && <HomePage navigateTo={navigateTo} />}
      {currentPage === 'emulator' && <USSDEmulator navigateTo={navigateTo} />}
      {currentPage === 'documentation' && <DocumentationPage navigateTo={navigateTo} />}
      {currentPage === 'notFound' && <NotFoundPage navigateTo={navigateTo} />}
    </div>
  );
}

export default App;
