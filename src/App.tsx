import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import Onboarding from './pages/Onboarding';
import Shell from './pages/Shell';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Inventory from './pages/Inventory';
import Accounting from './pages/Accounting';
import StaffPage from './pages/StaffPage';
import SettingsPage from './pages/Settings';
import Sections from './pages/Sections';

function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="pointer-events-none fixed bottom-6 start-1/2 z-[100] flex -translate-x-1/2 flex-col items-center gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="glass-strong flex items-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-bold shadow-2xl"
          >
            {t.kind === 'error' ? <XCircle size={17} className="text-rose-300" />
              : t.kind === 'info' ? <Info size={17} className="accent-text" />
              : <CheckCircle2 size={17} className="text-emerald-300" />}
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function Root() {
  const { storeType, dir } = useApp();
  const [page, setPage] = useState('dashboard');

  if (!storeType) return <><Onboarding /><Toasts /></>;

  const pages: Record<string, React.ReactNode> = {
    dashboard: <Dashboard />,
    pos: <POS />,
    inventory: <Inventory />,
    accounting: <Accounting />,
    staff: <StaffPage />,
    settings: <SettingsPage />,
    sections: <Sections sectionId="sections" onSelect={setPage} />,
  };
  const pageNode = page.startsWith('sec-') ? <Sections sectionId={page} onSelect={setPage} /> : pages[page];

  return (
    <>
      <Shell page={page} setPage={setPage}>
        <AnimatePresence mode="wait">
          <motion.div
            key={page + dir}
            initial={{ opacity: 0, y: 18, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.99 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            {pageNode}
          </motion.div>
        </AnimatePresence>
      </Shell>
      <Toasts />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Root />
    </AppProvider>
  );
}
