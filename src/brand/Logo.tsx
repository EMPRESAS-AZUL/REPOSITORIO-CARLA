import './logo.css';

type MarkProps = {
  size?: number;
  color?: string;
  eye?: string;
  /** desenha o símbolo em sequência (usado na transição de boas-vindas) */
  animated?: boolean;
};

/** Símbolo: cabeça do mascote (meia-lua + antenas com ponta pêssego). */
export function LogoMark({ size = 28, color = 'currentColor', eye = '#1c0b36', animated = false }: MarkProps) {
  return (
    <svg
      className={`lm ${animated ? 'is-animated' : ''}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden
      style={{ overflow: 'visible' }}
    >
      <line className="lm-ant lm-ant-l" pathLength={1} x1="22" y1="20" x2="16" y2="10" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
      <line className="lm-ant lm-ant-r" pathLength={1} x1="42" y1="20" x2="48" y2="10" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
      <circle className="lm-pop lm-tip-l" cx="15.5" cy="9" r="3.6" fill="#ffb38a" />
      <circle className="lm-pop lm-tip-r" cx="48.5" cy="9" r="3.6" fill="#ffb38a" />
      <path className="lm-head" pathLength={1} d="M8 46a24 24 0 0 1 48 0z" fill={color} stroke={color} strokeWidth="4.5" strokeLinejoin="round" />
      <circle className="lm-pop lm-eye-l" cx="23" cy="34" r="3.4" fill={eye} />
      <circle className="lm-pop lm-eye-r" cx="41" cy="34" r="3.4" fill={eye} />
    </svg>
  );
}

type LogoProps = {
  size?: number;
  color?: string;
  eye?: string;
  textColor?: string;
  showText?: boolean;
};

/** Logotipo completo: símbolo + "carla" com ponto pêssego. */
export function Logo({ size = 28, color = 'var(--violet-600)', eye = '#fff', textColor = 'var(--ink-900)', showText = true }: LogoProps) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.32 }}>
      <LogoMark size={size} color={color} eye={eye} />
      {showText && (
        <span style={{ fontWeight: 800, fontSize: size * 0.78, letterSpacing: '-0.04em', color: textColor, lineHeight: 1 }}>
          carla<span style={{ color: 'var(--peach-500)' }}>.</span>
        </span>
      )}
    </span>
  );
}
