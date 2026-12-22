import { motion } from 'framer-motion';
import { Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Select } from '../../components/Select';
import { easeOut } from '../../lib/motion';
import type { EtapaId, Lead, LeadInput } from './crm.types';
import { ETAPAS, ORIGENS, REGIMES } from './etapas';

/** Aceita "1.250,00", "1250,5", "1250.50" e "1250". Devolve null se não for um valor válido. */
export function lerValor(texto: string): number | null {
  let t = texto.replace(/[R$\s]/g, '');
  if (!t) return 0;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return /^\d+(\.\d{1,2})?$/.test(t) ? Number(t) : null;
}

type Props = {
  lead: Lead | null;
  etapaInicial: EtapaId;
  onSalvar: (dados: LeadInput) => void;
  onExcluir: () => void;
  onFechar: () => void;
};

export function LeadModal({ lead, etapaInicial, onSalvar, onExcluir, onFechar }: Props) {
  const [f, setF] = useState({
    empresa: lead?.empresa ?? '',
    contato: lead?.contato ?? '',
    telefone: lead?.telefone ?? '',
    email: lead?.email ?? '',
    regime: lead?.regime ?? '',
    origem: lead?.origem ?? '',
    honorario: lead?.honorario ? lead.honorario.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '',
    observacoes: lead?.observacoes ?? '',
    etapa: lead?.etapa ?? etapaInicial,
  });
  const [erro, setErro] = useState('');
  const [confirmar, setConfirmar] = useState(false);
  const caixa = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    caixa.current?.querySelector<HTMLElement>('input')?.focus();
    return () => anterior?.focus?.();
  }, []);

  const campo = (k: Exclude<keyof typeof f, 'etapa'>) => ({
    value: f[k],
    onChange: (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value })),
  });

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const honorario = lerValor(f.honorario);
    if (!f.empresa.trim()) return setErro('Informe o nome da empresa ou do cliente.');
    if (honorario === null) return setErro('Confira o honorário. Exemplo: 1.250,00');
    onSalvar({ ...f, empresa: f.empresa.trim(), contato: f.contato.trim(), honorario });
  };

  const teclas = (e: KeyboardEvent) => {
    if (e.key === 'Escape') return onFechar();
    if (e.key !== 'Tab' || !caixa.current) return;
    const itens = caixa.current.querySelectorAll<HTMLElement>('button, input, select, textarea');
    const primeiro = itens[0];
    const ultimo = itens[itens.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primeiro.focus();
    }
  };

  return createPortal(
    <motion.div
      className="crm-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onMouseDown={(e) => e.target === e.currentTarget && onFechar()}
      onKeyDown={teclas}
    >
      <motion.form
        ref={caixa}
        className="crm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="crm-modal-titulo"
        noValidate
        onSubmit={enviar}
        initial={{ y: 24, scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 12, scale: 0.98 }}
        transition={{ duration: 0.35, ease: easeOut }}
      >
        <div className="crm-modal-head">
          <h2 id="crm-modal-titulo">{lead ? 'Editar cliente' : 'Novo lead'}</h2>
          <button type="button" className="icon-btn" aria-label="Fechar" onClick={onFechar}><X size={17} /></button>
        </div>

        <div className="crm-form">
          <label className="is-full">Empresa ou cliente<input {...campo('empresa')} maxLength={120} /></label>
          <label>Contato<input {...campo('contato')} maxLength={80} /></label>
          <label>Telefone<input {...campo('telefone')} type="tel" maxLength={30} /></label>
          <label>E-mail<input {...campo('email')} type="email" maxLength={120} /></label>
          <label>Honorário mensal (R$)<input {...campo('honorario')} inputMode="decimal" placeholder="0,00" maxLength={16} /></label>
          <div className="crm-campo"><span>Regime tributário</span>
            <Select label="Regime tributário" placeholder="Selecione" options={REGIMES} value={f.regime} onChange={(regime) => setF((s) => ({ ...s, regime }))} />
          </div>
          <div className="crm-campo"><span>Origem</span>
            <Select label="Origem" placeholder="Selecione" options={ORIGENS} value={f.origem} onChange={(origem) => setF((s) => ({ ...s, origem }))} />
          </div>
          <div className="crm-campo is-full"><span>Etapa</span>
            <Select
              label="Etapa"
              options={ETAPAS.map((e) => ({ value: e.id, label: e.nome }))}
              value={f.etapa}
              onChange={(v) => setF((s) => ({ ...s, etapa: v as EtapaId }))}
            />
          </div>
          <label className="is-full">Observações<textarea {...campo('observacoes')} rows={3} maxLength={2000} /></label>
        </div>

        {erro && <p className="crm-erro" role="alert">{erro}</p>}

        <div className="crm-modal-foot">
          {lead && (
            <button type="button" className={`crm-excluir ${confirmar ? 'is-on' : ''}`} onClick={() => (confirmar ? onExcluir() : setConfirmar(true))}>
              <Trash2 size={14} /> {confirmar ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          )}
          <button type="button" className="crm-btn-leve" onClick={onFechar}>Cancelar</button>
          <button type="submit" className="crm-btn-escuro">{lead ? 'Salvar' : 'Criar lead'}</button>
        </div>
      </motion.form>
    </motion.div>,
    document.body,
  );
}
