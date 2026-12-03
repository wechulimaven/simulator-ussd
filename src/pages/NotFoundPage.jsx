import { useEffect, useState } from 'react';
import PageMeta from '../components/PageMeta';
import AppHeader from '../components/AppHeader';
import { brand } from '../brand';

const NotFoundPage = ({ navigateTo }) => {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
    navigateTo('home');
  }, [countdown, navigateTo]);

  return (
    <>
      <PageMeta title={`Page not found — ${brand.name}`} />
      <AppHeader navigateTo={navigateTo} current="missing" />
      <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-start justify-center px-5">
        <p className="text-sm font-semibold text-zinc-400">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">This page does not exist.</h1>
        <p className="mt-3 text-zinc-600">Going home in {countdown} seconds.</p>
        <div className="mt-6 flex gap-3">
          <button onClick={() => navigateTo('home')} className="rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white">
            Home
          </button>
          <button onClick={() => navigateTo('emulator')} className="rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold">
            Start testing
          </button>
        </div>
      </div>
    </>
  );
};

export default NotFoundPage;
