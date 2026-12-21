import { AnimatePresence, motion } from 'framer-motion';
import { Mic, Pause, Play, Square, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MAX_AUDIOS, MAX_AUDIO_SECONDS, addAudio, getAudioBlob, removeAudio } from '../../brain/contextStore';
import type { AudioNote } from '../../brain/types';

/* Reconhecimento de fala do navegador (Chrome/Edge). Opcional. */
type SR = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};
const SpeechRec: (new () => SR) | undefined =
  typeof window !== 'undefined'
    ? ((window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition)
    : undefined;

const BARS = 28;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

type Props = { clientId: string; audios: AudioNote[] };

export function AudioRecorder({ clientId, audios }: Props) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array(BARS).fill(0.08));
  const [live, setLive] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const recRef = useRef<MediaRecorder | null>(null);
  const srRef = useRef<SR | null>(null);
  const finalText = useRef('');
  const startedAt = useRef(0);
  const stopAll = useRef<() => void>(() => {});

  const full = audios.length >= MAX_AUDIOS;

  useEffect(() => () => stopAll.current(), []);

  const start = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Este navegador não permite gravar áudio. Use o campo de texto.');
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      setError('Não consegui acessar o microfone. Libere a permissão no navegador e tente de novo.');
      return;
    }

    const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((m) => MediaRecorder.isTypeSupported(m));
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);

    // ondas ao vivo
    const actx = new AudioContext();
    const analyser = actx.createAnalyser();
    analyser.fftSize = 128;
    actx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    let raf = 0;
    let frame = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (frame++ % 2) return;
      analyser.getByteFrequencyData(data);
      const next: number[] = [];
      for (let i = 0; i < BARS; i++) {
        const v = data[Math.floor((i / BARS) * data.length * 0.7)] / 255;
        next.push(Math.max(0.08, Math.min(1, v * 1.35)));
      }
      setLevels(next);
    };
    draw();

    // transcrição automática (rascunho)
    finalText.current = '';
    setLive('');
    let wantSr = !!SpeechRec;
    if (SpeechRec) {
      const sr = new SpeechRec();
      sr.lang = 'pt-BR';
      sr.continuous = true;
      sr.interimResults = true;
      sr.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) finalText.current += r[0].transcript + ' ';
          else interim += r[0].transcript;
        }
        setLive((finalText.current + interim).trim());
      };
      sr.onerror = () => {};
      sr.onend = () => {
        if (wantSr) {
          try {
            sr.start();
          } catch {
            /* já parado */
          }
        }
      };
      try {
        sr.start();
        srRef.current = sr;
      } catch {
        srRef.current = null;
      }
    }

    const timer = window.setInterval(() => {
      const s = (performance.now() - startedAt.current) / 1000;
      setElapsed(s);
      if (s >= MAX_AUDIO_SECONDS) stopAll.current();
    }, 200);

    rec.onstop = async () => {
      const duration = (performance.now() - startedAt.current) / 1000;
      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
      stream.getTracks().forEach((t) => t.stop());
      actx.close();
      if (duration < 1 || blob.size === 0) {
        setError('O áudio ficou curto demais. Tente de novo.');
        return;
      }
      setSaving(true);
      try {
        await addAudio(clientId, blob, duration, finalText.current);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setSaving(false);
      }
    };

    stopAll.current = () => {
      wantSr = false;
      cancelAnimationFrame(raf);
      clearInterval(timer);
      try {
        srRef.current?.stop();
      } catch {
        /* ok */
      }
      if (rec.state !== 'inactive') rec.stop();
      setRecording(false);
      setLevels(Array(BARS).fill(0.08));
      stopAll.current = () => {};
    };

    recRef.current = rec;
    startedAt.current = performance.now();
    setElapsed(0);
    rec.start(250);
    setRecording(true);
  };

  return (
    <div className="rec">
      <div className="rec-head">
        <span className="field-label">Áudios</span>
        <span className="rec-count">
          {audios.length}/{MAX_AUDIOS} · até {MAX_AUDIO_SECONDS / 60} min cada
        </span>
      </div>

      <AnimatePresence initial={false} mode="popLayout">
        {recording ? (
          <motion.div
            key="live"
            className="rec-live"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
          >
            <span className="rec-dot" />
            <span className="rec-time">{fmt(elapsed)}</span>
            <span className="rec-bars" aria-hidden>
              {levels.map((l, i) => (
                <span key={i} style={{ transform: `scaleY(${l})` }} />
              ))}
            </span>
            <button type="button" className="rec-stop" onClick={() => stopAll.current()} aria-label="Parar gravação">
              <Square size={13} fill="currentColor" />
            </button>
            {live && <p className="rec-transcript">“{live}”</p>}
          </motion.div>
        ) : (
          <motion.div key="list" className="rec-list" layout>
            {audios.map((a, i) => (
              <AudioItem key={a.id} index={i} note={a} clientId={clientId} />
            ))}
            {!full && (
              <motion.button
                layout
                type="button"
                className="rec-new"
                onClick={start}
                disabled={saving}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                <span className="rec-mic">
                  <Mic size={15} />
                </span>
                {saving ? 'Salvando…' : audios.length ? 'Gravar outro áudio' : 'Gravar um áudio'}
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function AudioItem({ note, index, clientId, readOnly }: { note: AudioNote; index: number; clientId: string; readOnly?: boolean }) {
  const [url, setUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let u: string | null = null;
    getAudioBlob(note.id).then((b) => {
      if (!b) return;
      u = URL.createObjectURL(b);
      setUrl(u);
    });
    return () => {
      audio.current?.pause();
      if (u) URL.revokeObjectURL(u);
    };
  }, [note.id]);

  const toggle = () => {
    if (!url) return;
    if (!audio.current) {
      const el = new Audio(url);
      el.ontimeupdate = () => setProgress(Math.min(1, el.currentTime / Math.max(1, note.durationSec)));
      el.onended = () => {
        setPlaying(false);
        setProgress(0);
      };
      audio.current = el;
    }
    if (playing) {
      audio.current.pause();
      setPlaying(false);
    } else {
      audio.current.play();
      setPlaying(true);
    }
  };

  return (
    <motion.div
      layout
      className="rec-item"
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <button type="button" className="rec-play" onClick={toggle} aria-label={playing ? 'Pausar' : 'Ouvir'}>
        {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
      </button>
      <div className="rec-item-body">
        <div className="rec-item-row">
          <strong>Áudio {index + 1}</strong>
          <small>{fmt(note.durationSec)}</small>
        </div>
        <span className="rec-progress">
          <span style={{ transform: `scaleX(${progress})` }} />
        </span>
        <small className="rec-item-tr">{note.transcript ? `“${note.transcript}”` : 'Sem transcrição automática — o cérebro processa depois.'}</small>
      </div>
      {!readOnly && <button type="button" className="rec-del" onClick={() => removeAudio(clientId, note.id)} aria-label="Apagar áudio">
        <Trash2 size={14} />
      </button>}
    </motion.div>
  );
}
