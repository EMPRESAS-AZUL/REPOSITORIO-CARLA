import { AnimatePresence, motion } from 'framer-motion';
import { Bot, LogOut, SquareKanban, Stethoscope, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LogoMark } from '../../brand/Logo';
import { easeOut } from '../../lib/motion';
import { useSession } from '../../services/session';

type Item = { to: string; label: string; icon: LucideIcon };

/** Serviços da barra lateral. Para incluir um novo, adicione aqui e crie a rota em App.tsx. */
export const NAV: Item[] = [
  { to: '/app/diagnostico', label: 'Diagnóstico', icon: Stethoscope },
  { to: '/app/crm', label: 'CRM', icon: SquareKanban },
  { to: '/app/agentes', label: 'Agentes', icon: Bot },
];

export function Sidebar({ introDelay = 0 }: { introDelay?: number }) {
  const { pathname } = useLocation();
  const { user, signOut } = useSession();
  const navigate = useNavigate();
  const [hover, setHover] = useState<string | null>(null);
  const initials = (user?.name || 'C').slice(0, 1).toUpperCase();

  return (
    <motion.aside
      className="sidebar"
      initial={{ x: -24, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.7, delay: introDelay, ease: easeOut }}
    >
      <motion.button
        className="sb-logo"
        whileHover={{ rotate: -8, scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => navigate('/app/diagnostico')}
        aria-label="Início"
      >
        <LogoMark size={26} color="#c4b5fd" eye="#1c0b36" />
      </motion.button>

      <nav className="sb-nav">
        {NAV.map((item, i) => {
          const active = pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <motion.div
              key={item.to}
              className="sb-item-wrap"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: introDelay + 0.15 + i * 0.07, duration: 0.45, ease: easeOut }}
              onHoverStart={() => setHover(item.to)}
              onHoverEnd={() => setHover(null)}
            >
              <NavLink to={item.to} className={`sb-item ${active ? 'is-active' : ''}`} aria-label={item.label}>
                {active && (
                  <>
                    <motion.span layoutId="sb-active" className="sb-active" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                    <motion.span layoutId="sb-notch" className="sb-notch" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                  </>
                )}
                <Icon size={18} strokeWidth={2} className="sb-icon" />
              </NavLink>
              <AnimatePresence>
                {hover === item.to && (
                  <motion.span
                    className="sb-tip"
                    initial={{ opacity: 0, x: -6, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -4, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </nav>

      <div className="sb-bottom">
        <div
          className="sb-item-wrap"
          onMouseEnter={() => setHover('logout')}
          onMouseLeave={() => setHover(null)}
        >
          <button
            className="sb-item"
            aria-label="Sair"
            onClick={() => {
              signOut();
              navigate('/login', { replace: true });
            }}
          >
            <LogOut size={17} className="sb-icon" />
          </button>
          <AnimatePresence>
            {hover === 'logout' && (
              <motion.span className="sb-tip" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
                Sair
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <span className="sb-avatar" title={user?.name}>{initials}</span>
      </div>
    </motion.aside>
  );
}
