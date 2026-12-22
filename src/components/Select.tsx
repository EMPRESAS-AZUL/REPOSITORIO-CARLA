import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { easeOut } from '../lib/motion';
import './select.css';

export type SelectOption = string | { value: string; label: string };

type Props = {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  /** Texto quando nada foi escolhido. Também vira a opção que limpa o campo. Sem ele, a escolha é obrigatória. */
  placeholder?: string;
  className?: string;
};

type Pos = { left: number; width: number; maxHeight: number; top?: number; bottom?: number };

const ALTURA = 280;
const MARGEM = 6;
const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Lista suspensa padrão do sistema. Use no lugar de <select>, que abre com o visual do navegador. */
export function Select({ label, value, options, onChange, placeholder, className = '' }: Props) {
  const itens = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  if (placeholder !== undefined) itens.unshift({ value: '', label: placeholder });

  const id = useId();
  const botao = useRef<HTMLButtonElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const digitado = useRef({ texto: '', em: 0 });
  const [pos, setPos] = useState<Pos | null>(null);
  const [foco, setFoco] = useState(0);
  const aberto = pos !== null;
  const atual = itens.find((i) => i.value === value);

  const abrir = () => {
    const r = botao.current!.getBoundingClientRect();
    const abaixo = window.innerHeight - r.bottom - MARGEM - 8;
    const acima = r.top - MARGEM - 8;
    const precisa = Math.min(ALTURA, itens.length * 38 + 14);
    const base = { left: r.left, width: r.width };
    setPos(
      abaixo >= precisa || abaixo >= acima
        ? { ...base, top: r.bottom + MARGEM, maxHeight: Math.min(ALTURA, abaixo) }
        : { ...base, bottom: window.innerHeight - r.top + MARGEM, maxHeight: Math.min(ALTURA, acima) },
    );
    setFoco(Math.max(0, itens.findIndex((i) => i.value === value)));
  };
  const fechar = () => setPos(null);
  const escolher = (i: number) => {
    onChange(itens[i].value);
    fechar();
  };

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: Event) => {
      const alvo = e.target as Node;
      if (!lista.current?.contains(alvo) && !botao.current?.contains(alvo)) fechar();
    };
    window.addEventListener('pointerdown', fora, true);
    window.addEventListener('scroll', fora, true);
    window.addEventListener('resize', fechar);
    return () => {
      window.removeEventListener('pointerdown', fora, true);
      window.removeEventListener('scroll', fora, true);
      window.removeEventListener('resize', fechar);
    };
  }, [aberto]);

  // Mantém o item em foco visível, sem rolar a página
  useLayoutEffect(() => {
    const ul = lista.current;
    const li = ul?.children[foco] as HTMLElement | undefined;
    if (!aberto || !ul || !li) return;
    if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop - 6;
    else if (li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop + li.offsetHeight - ul.clientHeight + 6;
  }, [aberto, foco]);

  const teclas = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!aberto) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        abrir();
      }
      return;
    }
    if (e.key === 'Tab') return fechar();
    const ultimo = itens.length - 1;
    if (e.key === 'Escape') {
      e.stopPropagation(); // fecha só a lista, não a janela em volta
      fechar();
    } else if (e.key === 'ArrowDown') setFoco((i) => Math.min(ultimo, i + 1));
    else if (e.key === 'ArrowUp') setFoco((i) => Math.max(0, i - 1));
    else if (e.key === 'Home') setFoco(0);
    else if (e.key === 'End') setFoco(ultimo);
    else if (e.key === 'Enter' || e.key === ' ') escolher(foco);
    else if (e.key.length === 1) {
      // Digitar as primeiras letras leva ao item
      const d = digitado.current;
      d.texto = (e.timeStamp - d.em > 700 ? '' : d.texto) + semAcento(e.key);
      d.em = e.timeStamp;
      const i = itens.findIndex((x) => x.value && semAcento(x.label).startsWith(d.texto));
      if (i >= 0) setFoco(i);
    } else return;
    e.preventDefault();
  };

  return (
    <>
      <button
        ref={botao}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={aberto ? id : undefined}
        aria-activedescendant={aberto ? `${id}-${foco}` : undefined}
        className={`select ${aberto ? 'is-open' : ''} ${atual?.value ? '' : 'is-empty'} ${className}`}
        onClick={() => (aberto ? fechar() : abrir())}
        onKeyDown={teclas}
      >
        <span>{atual?.label ?? placeholder ?? ''}</span>
        <ChevronDown size={15} strokeWidth={2.5} aria-hidden />
      </button>
      {pos &&
        createPortal(
          <motion.ul
            ref={lista}
            id={id}
            role="listbox"
            aria-label={label}
            className="select-lista"
            style={pos}
            initial={{ opacity: 0, y: pos.top === undefined ? 6 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: easeOut }}
            onMouseDown={(e) => e.preventDefault()} // o foco continua no campo
          >
            {itens.map((item, i) => (
              <li
                key={item.value}
                id={`${id}-${i}`}
                role="option"
                aria-selected={item.value === value}
                className={`select-item ${i === foco ? 'is-foco' : ''} ${item.value ? '' : 'is-vazio'}`}
                onMouseMove={() => i !== foco && setFoco(i)}
                onClick={() => escolher(i)}
              >
                {item.label}
              </li>
            ))}
          </motion.ul>,
          document.body,
        )}
    </>
  );
}
