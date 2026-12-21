import { useEffect, useId, useRef, useState } from 'react';
import './robot.css';

/**
 * Mascote da Carla — robô inspirado no logotipo do Android,
 * com antenas de ponta pêssego, "luz" no peito e braços articulados.
 * As animações são CSS puro (robot.css), dirigidas pelo atributo data-pose.
 *
 * Poses:
 *  - idle       → flutua e respira
 *  - wave       → acena com o braço direito
 *  - cover      → tapa os olhos (campo de senha em foco)
 *  - walk       → saltita (enquanto atravessa o card)
 *  - think      → inclina a cabeça e coça a antena (durante o quiz)
 *  - celebrate  → braços para cima e pulo
 */
export type RobotPose = 'idle' | 'wave' | 'cover' | 'walk' | 'think' | 'celebrate';

type Props = {
  pose?: RobotPose;
  size?: number;
  tone?: 'light' | 'brand';
  followCursor?: boolean;
  facing?: 'left' | 'right';
  className?: string;
};

const palettes = {
  light: { body: '#fbf9ff', bodyShade: '#ddd0ff', eye: '#1c0b36', limb: '#efe8ff', antenna: '#fbf9ff' },
  brand: { body: '#a78bfa', bodyShade: '#7c3aed', eye: '#1c0b36', limb: '#9a7af7', antenna: '#a78bfa' },
};

export function Robot({ pose = 'idle', size = 220, tone = 'light', followCursor = true, facing = 'right', className }: Props) {
  const p = palettes[tone];
  const gid = useId().replace(/:/g, '');
  const ref = useRef<SVGSVGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const [blink, setBlink] = useState(false);

  // Olhos seguem o cursor (direto no DOM, sem re-render)
  useEffect(() => {
    if (!followCursor) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        const eyes = eyesRef.current;
        if (!el || !eyes) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height * 0.22;
        let dx = e.clientX - cx;
        const dy = e.clientY - cy;
        if (facing === 'left') dx = -dx; // o SVG está espelhado
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 380);
        eyes.style.transform = `translate(${((dx / d) * 10 * k).toFixed(2)}px, ${((dy / d) * 7 * k).toFixed(2)}px)`;
      });
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [followCursor, facing]);

  // Piscar
  useEffect(() => {
    let t: number;
    let t2: number;
    const loop = () => {
      t = window.setTimeout(() => {
        setBlink(true);
        t2 = window.setTimeout(() => setBlink(false), 130);
        loop();
      }, 2200 + Math.random() * 2600);
    };
    loop();
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, []);

  const happy = pose === 'celebrate' || pose === 'wave';

  return (
    <svg
      ref={ref}
      className={`rb ${className ?? ''}`}
      data-pose={pose}
      data-facing={facing}
      width={size}
      height={size * (560 / 512)}
      viewBox="0 0 512 560"
      aria-hidden
    >
      <defs>
        <linearGradient id={`b${gid}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={p.body} />
          <stop offset="1" stopColor={p.bodyShade} />
        </linearGradient>
        <radialGradient id={`c${gid}`}>
          <stop offset="0" stopColor="#fff4ec" />
          <stop offset="0.55" stopColor="#ffb38a" />
          <stop offset="1" stopColor="#ff9f6e" />
        </radialGradient>
      </defs>

      <ellipse className="rb-shadow" cx="256" cy="540" rx="120" ry="14" fill="#1c0b36" opacity="0.16" />

      <g className="rb-tilt">
        <g className="rb-bounce">
          {/* pernas */}
          <rect className="rb-leg-l" x="170" y="372" width="64" height="128" rx="32" fill={`url(#b${gid})`} />
          <rect className="rb-leg-r" x="278" y="372" width="64" height="128" rx="32" fill={`url(#b${gid})`} />

          {/* corpo */}
          <rect x="128" y="176" width="256" height="224" rx="26" fill={`url(#b${gid})`} />
          <path d="M128 176h256v40H128z" fill={`url(#b${gid})`} />
          <circle className="rb-core" cx="256" cy="282" r="20" fill={`url(#c${gid})`} />
          <circle cx="256" cy="282" r="34" fill="none" stroke="#ffb38a" strokeOpacity="0.35" strokeWidth="3" />

          {/* cabeça */}
          <g className="rb-head">
            <g className="rb-ant-l">
              <line x1="188" y1="72" x2="154" y2="22" stroke={p.antenna} strokeWidth="16" strokeLinecap="round" />
              <circle cx="152" cy="18" r="14" fill="#ffb38a" />
            </g>
            <g className="rb-ant-r">
              <line x1="324" y1="72" x2="358" y2="22" stroke={p.antenna} strokeWidth="16" strokeLinecap="round" />
              <circle cx="360" cy="18" r="14" fill="#ffb38a" />
            </g>

            <path d="M128 160a128 118 0 0 1 256 0z" fill={`url(#b${gid})`} />

            <g ref={eyesRef} className="rb-eyes">
              {happy ? (
                <>
                  <path d="M186 108q18-22 36 0" fill="none" stroke={p.eye} strokeWidth="12" strokeLinecap="round" />
                  <path d="M290 108q18-22 36 0" fill="none" stroke={p.eye} strokeWidth="12" strokeLinecap="round" />
                </>
              ) : (
                <g className={`rb-eye-pair ${blink ? 'is-blink' : ''}`}>
                  <ellipse cx="204" cy="104" rx="17" ry="17" fill={p.eye} />
                  <ellipse cx="308" cy="104" rx="17" ry="17" fill={p.eye} />
                  <circle cx="210" cy="98" r="5" fill="#fff" opacity="0.9" />
                  <circle cx="314" cy="98" r="5" fill="#fff" opacity="0.9" />
                </g>
              )}
            </g>
            <ellipse cx="176" cy="136" rx="14" ry="7" fill="#ffb38a" opacity="0.45" />
            <ellipse cx="336" cy="136" rx="14" ry="7" fill="#ffb38a" opacity="0.45" />
          </g>

          {/* braços (por cima, para conseguir tapar os olhos) */}
          <g className="rb-arm rb-arm-l">
            <g className="rb-arm-swing">
              <rect x="44" y="184" width="64" height="200" rx="32" fill={p.limb} stroke={p.bodyShade} strokeOpacity="0.35" strokeWidth="2" />
            </g>
          </g>
          <g className="rb-arm rb-arm-r">
            <g className="rb-arm-swing">
              <rect x="404" y="184" width="64" height="200" rx="32" fill={p.limb} stroke={p.bodyShade} strokeOpacity="0.35" strokeWidth="2" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
