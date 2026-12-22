import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BellOff,
  Briefcase,
  Building2,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  FileText,
  Landmark,
  PlusCircle,
  Receipt,
  Scale,
  Sparkles,
  Target,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogoMark } from '../../brand/Logo';
import { CountUp } from '../../components/CountUp';
import { TextReveal } from '../../components/TextReveal';
import { cardIn, easeOut, hoverLift, stagger } from '../../lib/motion';
import { loadProfile } from '../../services/profile';
import { useSession } from '../../services/session';
import { useIntroDelay } from '../shell/AppShell';
import {
  documentos,
  eventosCalendario,
  impacto,
  notificacoes,
  obrigacoes,
  proximoVencimento,
  saudeFiscal,
} from './demoData';
import './diagnostico.css';

export function DiagnosticoPage() {
  const delay = useIntroDelay();
  const { user } = useSession();
  const profile = user ? loadProfile(user.id) : null;

  return (
    <motion.div className="diag" initial="hidden" animate="show" variants={stagger(0.07, delay + 0.1)}>
      <div className="diag-main">
        <Hero empresa={profile?.empresa} delay={delay} />
        <div className="diag-row r2">
          <EmpresaCard profile={profile} />
          <SaudeCard />
          <ImpactoCard />
        </div>
        <div className="diag-row r3">
          <ObrigacoesCard />
          <div className="diag-stack">
            <VencimentoCard />
            <AgentesCta />
          </div>
        </div>
      </div>
      <aside className="diag-side">
        <Calendario />
        <Documentos />
        <Notificacoes />
        <p className="demo-note">Painel com dados de exemplo até a integração das agentes.</p>
      </aside>
    </motion.div>
  );
}

/* ---------------------------------------------------------------- Hero */

function Hero({ empresa, delay }: { empresa?: string; delay: number }) {
  return (
    <motion.section className="card card-dark hero" variants={cardIn}>
      <div className="hero-glow" aria-hidden />
      <div className="hero-copy">
        <TextReveal
          as="h1"
          className="hero-title"
          delay={delay + 0.35}
          speed={0.022}
          parts={['Sua contabilidade sempre ', { text: 'em dia', className: 'serif-accent' }]}
        />
        <motion.p
          className="hero-sub"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.9, duration: 0.6 }}
        >
          Acompanhe o diagnóstico {empresa ? <>da <strong>{empresa}</strong></> : 'da sua empresa'} e deixe as agentes de IA
          cuidarem da rotina fiscal.
        </motion.p>
      </div>
      <div className="hero-actions">
        <motion.button
          className="btn-peach"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: delay + 1, type: 'spring', stiffness: 300, damping: 20 }}
        >
          <PlusCircle size={16} /> Novo diagnóstico
        </motion.button>
      </div>
      <div className="hero-team">
        <div className="avatars">
          <span className="avatar-count">+2</span>
          {['#c4b5fd', '#ffb38a', '#a78bfa', '#ddd0ff'].map((c, i) => (
            <motion.span
              key={c}
              className="avatar-bot"
              style={{ background: c }}
              initial={{ opacity: 0, x: 12, scale: 0.6 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ delay: delay + 0.6 + i * 0.08, type: 'spring', stiffness: 320, damping: 20 }}
            >
              <LogoMark size={20} color="#1c0b36" eye={c} />
            </motion.span>
          ))}
        </div>
        <span className="online-pill">
          <span className="pulse-dot" /> Agentes chegando em breve
        </span>
      </div>
    </motion.section>
  );
}

/* ---------------------------------------------------------- Empresa */

function EmpresaCard({ profile }: { profile: ReturnType<typeof loadProfile> }) {
  const items = [
    { icon: Building2, label: 'Empresa', value: profile?.empresa || '—' },
    { icon: Scale, label: 'Regime', value: profile?.regime || '—' },
    { icon: Briefcase, label: 'Segmento', value: profile?.segmento || '—' },
    { icon: Users, label: 'Equipe', value: profile?.porte || '—' },
    { icon: Target, label: 'Foco', value: profile?.objetivo || '—' },
  ];
  return (
    <motion.section className="card empresa" variants={cardIn} whileHover={hoverLift}>
      <div className="card-head">
        <span className="card-title">
          Perfil da empresa <span className="badge">● {items.filter((i) => i.value !== '—').length}</span>
        </span>
        <button className="icon-btn" aria-label="Editar perfil">
          <PlusCircle size={16} />
        </button>
      </div>
      <div className="empresa-grid">
        {items.map((it, i) => (
          <motion.div
            key={it.label}
            className="empresa-item"
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.5 + i * 0.06, duration: 0.45, ease: easeOut }}
          >
            <span className={`empresa-icon t${i % 3}`}>
              <it.icon size={18} />
            </span>
            <span className="empresa-value" title={it.value}>{it.value}</span>
            <span className="empresa-label">{it.label}</span>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------ Saúde fiscal */

function SaudeCard() {
  return (
    <motion.section className="card saude" variants={cardIn} whileHover={hoverLift}>
      <div className="card-head">
        <span className="card-label">Saúde fiscal</span>
        <button className="icon-btn" aria-label="Detalhes">
          <ArrowRight size={16} />
        </button>
      </div>
      <div className="big-number">
        <CountUp to={saudeFiscal.score} delay={0.6} />
        <small>%</small>
      </div>
      <div className="seg-bars">
        {saudeFiscal.segmentos.map((s, i) => (
          <div key={s.label} className="seg-bar" style={{ flex: s.value }}>
            <span className="seg-bar-label">{s.label}</span>
            <motion.span
              className={`seg-bar-fill tone-${s.tone}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.8 + i * 0.12, duration: 0.8, ease: easeOut }}
            />
            <span className="seg-bar-value">
              <i className={`dot tone-${s.tone}`} /> {s.value}%
            </span>
          </div>
        ))}
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------ Impacto */

function ImpactoCard() {
  return (
    <motion.section className="card impacto" variants={cardIn} whileHover={hoverLift}>
      <div className="card-head">
        <span className="card-label">Economia</span>
        <span className="card-label muted-2">Tributos</span>
      </div>
      <div className="impacto-bars">
        {impacto.barras.map((b, i) => (
          <div key={b.label} className="impacto-col">
            {b.highlight && (
              <motion.span
                className="badge is-dark impacto-badge"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 }}
              >
                {impacto.badge}
              </motion.span>
            )}
            <motion.span
              className={`impacto-bar tone-${b.tone} ${b.highlight ? 'is-hl' : ''}`}
              initial={{ height: 0 }}
              animate={{ height: `${b.value * 100}%` }}
              transition={{ delay: 0.7 + i * 0.12, duration: 1, ease: easeOut }}
            />
          </div>
        ))}
      </div>
    </motion.section>
  );
}

/* --------------------------------------------------------- Obrigações */

function ObrigacoesCard() {
  const [periodo, setPeriodo] = useState<'semanal' | 'mensal'>('mensal');
  const d = obrigacoes[periodo];
  const ticks = 46;
  const filled = Math.round((d.concluidas / d.total) * ticks);
  return (
    <motion.section className="card obrig" variants={cardIn} whileHover={hoverLift}>
      <div className="card-head">
        <span className="card-title">Obrigações</span>
        <div className="seg">
          {(['semanal', 'mensal'] as const).map((p) => (
            <button key={p} className={periodo === p ? 'is-active' : ''} onClick={() => setPeriodo(p)}>
              {periodo === p && <motion.span layoutId="obrig-seg" className="seg-bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span>{p === 'semanal' ? 'Semanal' : 'Mensal'}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="obrig-numbers" key={periodo}>
        <span className="big-number sm">
          <CountUp to={d.concluidas} pad={2} delay={0.1} duration={1} />
        </span>
        <span className="obrig-sep" />
        <span className="big-number sm">
          <CountUp to={d.total} pad={2} delay={0.1} duration={1} />
        </span>
        <span className="card-label">obrigações concluídas</span>
      </div>
      <div className="ticks" key={`t-${periodo}`}>
        {Array.from({ length: ticks }).map((_, i) => (
          <motion.span
            key={i}
            className={`tick ${i < filled ? 'is-on' : ''}`}
            initial={{ scaleY: 0.2, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ delay: 0.15 + i * 0.012, duration: 0.3 }}
          />
        ))}
      </div>
      <div className="obrig-mini">
        <div className="mini">
          <span className="mini-icon"><Receipt size={18} /></span>
          <strong><CountUp to={d.guias} delay={0.3} duration={1} /></strong>
          <span className="card-label">Guias emitidas</span>
        </div>
        <div className="mini">
          <span className="mini-icon"><FileCheck2 size={18} /></span>
          <strong><CountUp to={d.declaracoes} delay={0.35} duration={1} /></strong>
          <span className="card-label">Declarações entregues</span>
        </div>
      </div>
    </motion.section>
  );
}

/* --------------------------------------------------------- Vencimento */

function VencimentoCard() {
  const [open, setOpen] = useState(true);
  return (
    <motion.section className="card card-dark venc" variants={cardIn}>
      <AnimatePresence mode="wait">
        {open ? (
          <motion.div
            key="pill"
            className="venc-pill"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.35, ease: easeOut }}
          >
            <span className="venc-icon"><CalendarClock size={16} /></span>
            <span className="venc-text">
              <strong>{proximoVencimento.titulo}</strong>
              <small>{proximoVencimento.quando}</small>
            </span>
            <button className="venc-x" onClick={() => setOpen(false)} aria-label="Dispensar">
              <X size={14} />
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="empty"
            className="venc-empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setOpen(true)}
          >
            Sem alertas por aqui · mostrar de novo
          </motion.button>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

/* ---------------------------------------------------------- CTA agentes */

function AgentesCta() {
  const navigate = useNavigate();
  return (
    <motion.section className="card cta" variants={cardIn} whileHover={hoverLift}>
      <div className="cta-art">
        <span className="cta-icon"><Zap size={16} /></span>
      </div>
      <div className="cta-body">
        <h3>Potencialize com as suas agentes</h3>
        <ul>
          <li><span className="tick-dot" /> Rotinas fiscais automáticas</li>
          <li><span className="tick-dot" /> Conferência de documentos</li>
          <li><span className="tick-dot" /> Alertas inteligentes</li>
        </ul>
        <motion.button className="btn-soft" whileTap={{ scale: 0.97 }} onClick={() => navigate('/app/agentes')}>
          <Sparkles size={14} /> Ver área das agentes
        </motion.button>
      </div>
    </motion.section>
  );
}

/* -------------------------------------------------------- Calendário */

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function Calendario() {
  const today = useMemo(() => new Date(), []);
  const [offset, setOffset] = useState(0);
  const [dir, setDir] = useState(1);
  const [selected, setSelected] = useState(iso(today));

  const days = useMemo(() => {
    const start = new Date(today);
    start.setDate(today.getDate() - ((today.getDay() + 6) % 7) + offset * 7); // segunda-feira
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [today, offset]);

  const ref = days[0];
  const go = (n: number) => {
    setDir(n);
    setOffset((o) => o + n);
  };

  return (
    <motion.section className="side-block" variants={cardIn}>
      <div className="card-head">
        <AnimatePresence mode="wait" initial={false}>
          <motion.h2
            key={`${ref.getMonth()}-${ref.getFullYear()}`}
            className="cal-title"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {MESES[ref.getMonth()]}, {ref.getFullYear()}
          </motion.h2>
        </AnimatePresence>
        <div className="cal-nav">
          <button className="icon-btn round" onClick={() => go(-1)} aria-label="Semana anterior"><ChevronLeft size={16} /></button>
          <button className="icon-btn round" onClick={() => go(1)} aria-label="Próxima semana"><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="cal-strip-wrap">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={offset}
            className="cal-strip"
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.35, ease: easeOut }}
          >
            {days.map((d) => {
              const key = iso(d);
              const ev = eventosCalendario[key] || 0;
              const isSel = selected === key;
              const isToday = key === iso(today);
              return (
                <button key={key} className={`cal-day ${isSel ? 'is-sel' : ''} ${isToday ? 'is-today' : ''}`} onClick={() => setSelected(key)}>
                  {isSel && <motion.span layoutId="cal-sel" className="cal-sel" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
                  <span className="cal-dow">{DIAS[d.getDay()]}</span>
                  <span className="cal-num">{d.getDate()}</span>
                  <span className="cal-dots">
                    {Array.from({ length: Math.min(ev, 3) }).map((_, i) => <i key={i} />)}
                  </span>
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.section>
  );
}

/* --------------------------------------------------------- Documentos */

const docIcon = { 'NF-e': FileText, DARF: Landmark, Balancete: Scale, Folha: Users } as const;

function Documentos() {
  return (
    <motion.section className="side-block" variants={cardIn}>
      <div className="card-head">
        <h3 className="card-title lg">Documentos recentes</h3>
        <button className="icon-btn" aria-label="Adicionar documento"><PlusCircle size={16} /></button>
      </div>
      <div className="docs">
        {documentos.map((d, i) => {
          const Icon = docIcon[d.tag as keyof typeof docIcon] || FileText;
          return (
            <motion.article
              key={d.titulo}
              className="doc card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.08, duration: 0.5, ease: easeOut }}
              whileHover={hoverLift}
            >
              <div className={`doc-thumb tone-${d.tone}`}>
                <span className="doc-icon"><Icon size={20} /></span>
                <span className="badge is-dark doc-tag">{d.tag}</span>
              </div>
              <h4>{d.titulo}</h4>
              <div className="doc-meta">
                <span>{d.meta}</span>
                <span>· {d.itens} {d.itens === 1 ? 'arquivo' : 'arquivos'}</span>
              </div>
            </motion.article>
          );
        })}
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------ Notificações */

const TABS = [
  { key: 'geral', label: 'Visão geral' },
  { key: 'fiscal', label: 'Fiscal' },
  { key: 'agentes', label: 'Agentes' },
] as const;

function Notificacoes() {
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('geral');
  const [muted, setMuted] = useState(false);
  const list = notificacoes[tab];
  return (
    <motion.section className="side-block" variants={cardIn}>
      <div className="card-head">
        <h3 className="card-title lg">Notificações</h3>
        <div className="notif-actions">
          <button className={`icon-btn ${!muted ? 'is-dark' : ''}`} onClick={() => setMuted(false)} aria-label="Ativar"><Bell size={14} /></button>
          <button className={`icon-btn ${muted ? 'is-dark' : ''}`} onClick={() => setMuted(true)} aria-label="Silenciar"><BellOff size={14} /></button>
        </div>
      </div>
      <div className="seg notif-tabs">
        {TABS.map((t) => (
          <button key={t.key} className={tab === t.key ? 'is-active' : ''} onClick={() => setTab(t.key)}>
            {tab === t.key && <motion.span layoutId="notif-tab" className="seg-bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.ul
          key={tab}
          className="notif-list"
          initial="hidden"
          animate="show"
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          variants={stagger(0.06)}
        >
          {list.map((n) => (
            <motion.li key={n.titulo} className="notif card" variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}>
              <span className="notif-avatar"><LogoMark size={18} color="#1c0b36" eye="#ddd0ff" /></span>
              <div className="notif-body">
                <p>{n.titulo}</p>
                <span className="notif-meta">{n.tipo}</span>
              </div>
              <div className="notif-right">
                <button className="badge is-dark">{n.acao} <ArrowUpRight size={11} /></button>
                <span className="notif-meta">{n.quando}</span>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </AnimatePresence>
    </motion.section>
  );
}
