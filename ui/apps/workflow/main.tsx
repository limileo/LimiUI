import { useEffect, useState } from 'react';
import { LimiProvider } from '@/components/ui';
import { siteLocale } from '../../language';
import { createRoot } from 'react-dom/client';
import { Workflow } from './workflow';
import { isWorkflow, pages } from './pages';
import 'limiui/styles.css';
import '../dashboard/dashboard.css';
import './workflow.css';

function route() {
  const hash = location.hash.slice(1);
  return isWorkflow(hash) ? hash : 'writing';
}
function App() {
  const [page, navigate] = useState(route);
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const update = () => navigate(route());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.title = pages.find((p) => p.id === page)!.title + ' · LimiUI';
  }, [dark, page]);
  return <Workflow key={page} page={page} dark={dark} toggleTheme={() => setDark(!dark)} standalone />;
}
document.documentElement.lang = siteLocale;
createRoot(document.getElementById('root')!).render(<LimiProvider locale={siteLocale}><App /></LimiProvider>);
