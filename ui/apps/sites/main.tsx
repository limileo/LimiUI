import { useEffect, useState } from 'react';
import { LimiProvider } from '@/components/ui';
import { siteLocale } from '../../language';
import { createRoot } from 'react-dom/client';
import { Sites } from './sites';
import { isSite, sites } from './pages';
import 'limiui/styles.css';
import './sites.css';

function route() {
  const id = location.hash.slice(1);
  return isSite(id) ? id : 'gateway';
}
function App() {
  const [page, navigate] = useState(route);
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const update = () => { navigate(route()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.title = sites.find(site => site.id === page)!.title + ' · LimiUI';
  }, [dark, page]);
  return <Sites page={page} dark={dark} toggleTheme={() => setDark(!dark)} standalone/>;
}
document.documentElement.lang = siteLocale;
createRoot(document.getElementById('root')!).render(<LimiProvider locale={siteLocale}><App /></LimiProvider>);
