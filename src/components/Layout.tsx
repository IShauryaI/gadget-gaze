import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Moon, Sun, X } from 'lucide-react';
import PhonePicture from '@/components/PhoneDrawing';
import { useCompare } from '@/hooks/use-compare';
import { getPhoneById, phones } from '@/utils/mockData';

const ThemeButton = () => {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const change = () => {
    document.documentElement.classList.toggle('dark', !dark);
    localStorage.setItem('theme', dark ? 'light' : 'dark');
    setDark(!dark);
  };
  return (
    <button type="button" onClick={change} className="grid h-11 w-11 place-items-center rounded-md" aria-label={dark ? 'Use the light theme' : 'Use the dark theme'}>
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
};

const CompareBar = () => {
  const { chosen, toggle, clear } = useCompare();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  if (!chosen.length || pathname === '/compare') return null;
  return (
    <section aria-label="Phones to compare" className="sticky bottom-0 z-10 border-t bg-card">
      <div className="page flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
        {chosen.map((id) => {
          const phone = getPhoneById(id)!;
          return (
            <span key={id} className="flex items-center gap-2">
              <PhonePicture phone={phone} className="h-12 w-auto shrink-0" eager />
              <span className="text-sm font-semibold sm:text-base">{phone.model}</span>
              <button type="button" onClick={() => toggle(id)} className="grid h-9 w-9 place-items-center rounded-md" aria-label={`Remove ${phone.model}`}><X className="h-4 w-4" /></button>
            </span>
          );
        })}
        {chosen.length === 1 && <span className="text-sm text-muted-foreground">Choose one more</span>}
        <span className="ml-auto flex gap-2">
          <button type="button" onClick={clear} className="button">Clear</button>
          <button type="button" disabled={chosen.length < 2} onClick={() => navigate(`/compare?phone1=${chosen[0]}&phone2=${chosen[1]}`)} className="button-main disabled:opacity-50">Compare</button>
        </span>
      </div>
    </section>
  );
};

const Layout = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-card">
        <div className="page flex flex-wrap items-center gap-x-4 py-2 sm:flex-nowrap">
          <Link to="/" className="mr-auto flex min-h-11 items-center whitespace-nowrap text-lg font-bold" style={{ fontStretch: '120%' }}>Gadget Gaze</Link>
          <nav aria-label="Main" className="order-last -mx-2 flex w-full sm:order-none sm:mx-0 sm:w-auto">
            {[['/', 'Phones'], ['/compare', 'Compare'], ['/crawler', 'Text reader']].map(([to, label]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => `flex h-11 items-center whitespace-nowrap px-2 text-sm font-semibold sm:px-3 sm:text-base ${isActive ? 'text-primary underline decoration-2 underline-offset-8' : ''}`}>{label}</NavLink>
            ))}
          </nav>
          <ThemeButton />
        </div>
      </header>
      <main className="flex-grow"><Outlet /></main>
      <CompareBar />
      <footer className="border-t py-6 text-sm text-muted-foreground">
        <div className="page">
          <p>A student project with eight sample phones. Search counts are made up. Text reader by Shaurya, spelling checker by Aiswariya.</p>
          <p className="mt-3">Photos from Wikimedia Commons, cropped:{' '}
            {phones.filter((phone) => phone.photo).map(({ id, model, photo }, i) => (
              <span key={id}>{i > 0 && ', '}<a href={photo!.page} className="underline underline-offset-2">{model}</a> by {photo!.by} ({photo!.license})</span>
            ))}. The other two are drawings.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
