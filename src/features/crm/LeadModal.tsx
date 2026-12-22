import { motion } from 'framer-motion';
import { Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Select } from '../../components/Select';
import { easeOut } from '../../lib/motion';
import type { Fluxo, Lead, LeadInput } from './crm.types';
import { ORIGENS, REGIMES, SERVICOS, TEXTOS } from './opcoes';

/** Aceita "1.250,00", "1250,5", "1250.50" e "1250". Devolve null se não for um valor válido. */
export function lerValor(texto: string): number | null {
  let t = texto.replace(/[R$\s]/g, '');
  if (!t) return 0;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return /^\d+(\.\d{1,2})?$/.test(t) ? Number(t) : null;
}

const mascaraData = (v: string) =>
  v.replace(/\D/g, '').slice(0, 8).replace(/^(\d{2})(\d)/, '$1/$2').replace(/^(\d{2}\/\d{2})(\d)/, '$1/$2');

/** "20/01/2027" → "2027-01-20". Vazio devolve ''; data que não existe devolve null. */
export function lerData(texto: string): string | null {
  if (!texto) return '';
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!m) return null;
  const [, d, mes, a] = m;
  const data = new Date(Number(a), Number(mes) - 1, Number(d));
  const existe = data.getFullYear() === Number(a) && data.getMonth() === Number(mes) - 1 && data.getDate() === Number(d);
  return existe ? `${a}-${mes}-${d}` : null;
}

type Props = {
  fluxo: Fluxo;
  lead: Lead | null;
  etapaInicial: string;
  onSalvar: (dados: LeadInput) => void;
  onExcluir: () => void;
  onFechar: () => void;
};

export function LeadModal({ fluxo, lead, etapaInicial, onSalvar, onExcluir, onFechar }: Props) {
  const t = TEXTOS[fluxo.trilha];
  const escritorio = fluxo.trilha === 'escritorio';
  const [f, setF] = useState({
    empresa: lead?.empresa ?? '',
    contato: lead?.contato ?? '',
    telefone: lead?.telefone ?? '',
    email: lead?.email ?? '',
    regime: lead?.regime ?? '',
    origem: lead?.origem ?? '',
    servico: lead?.servico ?? '',
    vencimento: lead?.vencimento ? lead.vencimento.split('-').reverse().join('/') : '',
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
    if (!f.empresa.trim()) return setErro(t.semTitulo);
    if (honorario === null) return setErro('Confira o valor. Exemplo: 1.250,00');
    const vencimento = lerData(f.vencimento);
    if (vencimento === null) return setErro('Confira o vencimento. Exemplo: 20/01/2027');
    onSalvar({ ...f, vencimento, empresa: f.empresa.trim(), contato: f.contato.trim(), honorario });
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
          <h2 id="crm-modal-titulo">{lead ? t.editar : t.novo}</h2>
          <button type="button" className="icon-btn" aria-label="Fechar" onClick={onFechar}><X size={17} /></button>
        </div>

        <div className="crm-form">
          <label className="is-full">{t.titulo}<input {...campo('empresa')} maxLength={120} /></label>
          <label className={escritorio ? '' : 'is-full'}>{t.pessoa}<input {...campo('contato')} maxLength={80} /></label>
          {escritorio && (
            <>
              <label>Telefone<input {...campo('telefone')} type="tel" maxLength={30} /></label>
              <label>E-mail<input {...campo('email')} type="email" maxLength={120} /></label>
              <div className="crm-campo"><span>Serviço</span>
                <Select label="Serviço" placeholder="Selecione" options={SERVICOS} value={f.servico} onChange={(servico) => setF((s) => ({ ...s, servico }))} />
              </div>
            </>
          )}
          <label>{t.valor}<input {...campo('honorario')} inputMode="decimal" placeholder="0,00" maxLength={16} /></label>
          <label>Vencimento
            <input value={f.vencimento} onChange={(e) => setF((s) => ({ ...s, vencimento: mascaraData(e.target.value) }))} inputMode="numeric" placeholder="dd/mm/aaaa" />
          </label>
          {escritorio && <><div className="crm-campo"><span>Regime tributário</span>
            <Select label="Regime tributário" placeholder="Selecione" options={REGIMES} value={f.regime} onChange={(regime) => setF((s) => ({ ...s, regime }))} />
          </div>
          <div className="crm-campo"><span>Origem</span>
            <Select label="Origem" placeholder="Selecione" options={ORIGENS} value={f.origem} onChange={(origem) => setF((s) => ({ ...s, origem }))} />
          </div></>}
          <div className="crm-campo is-full"><span>Etapa</span>
            <Select
              label="Etapa"
              options={fluxo.areas.flatMap((a) => a.etapas.map((e) => ({ value: e.id, label: `${a.nome} · ${e.nome}` })))}
              value={f.etapa}
              onChange={(v) => setF((s) => ({ ...s, etapa: v }))}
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
          <button type="submit" className="crm-btn-escuro">{lead ? 'Salvar' : t.criar}</button>
        </div>
      </motion.form>
    </motion.div>,
    document.body,
  );
}
