import { Pause, Play } from 'lucide-react';
import { useEstado, useMontado } from '../estado.js';
import { relogio, restante } from '../logica.js';
import { FASES, estaNoComeco, iniciarOuPausar } from '../pomodoro.js';
import { cx, estiloBotao, useAgora } from './base.jsx';

const R = 92, VOLTA = 2 * Math.PI * R;
// Relógio do pomodoro com anel de progresso e as quatro bolhas do ciclo.
export default function Mostrador() {
  const { t, d } = useEstado(), montado = useMontado();
  useAgora(!!t.end);
  const ms = montado ? restante(t) : t.left, parte = ms / (t.cfg[t.fase] * 6e4), materia = t.fase === 0 && d.materia?.trim();
  return <div className="grid justify-items-center gap-5">
    <div className="relative w-full max-w-72"><svg viewBox="0 0 200 200" aria-hidden className="block -rotate-90"><circle cx="100" cy="100" r={R} fill="none" strokeWidth="8" className="stroke-line" /><circle cx="100" cy="100" r={R} fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-pen" strokeDasharray={VOLTA} strokeDashoffset={VOLTA * (1 - parte)} /></svg>
      <div className="absolute inset-0 grid place-content-center text-center"><p aria-live="polite" className="px-8 text-soft">{FASES[t.fase]}{materia && `: ${materia}`}</p><p role="timer" className="text-6xl font-bold tracking-tight tabular-nums">{relogio(ms)}</p></div></div>
    <button type="button" onClick={iniciarOuPausar} className={cx(estiloBotao.cheio, 'min-w-40 text-lg')}>{t.end ? <Pause aria-hidden className="size-5 fill-current" /> : <Play aria-hidden className="size-5 fill-current" />}{t.end ? 'Pausar' : estaNoComeco(t) ? 'Começar' : 'Continuar'}</button>
    <p className="flex items-center gap-2 text-sm text-soft">{[0, 1, 2, 3].map(i => <span key={i} aria-hidden className={cx('size-4 rounded-full border-2 border-pen', i < t.n && 'marcada bg-pen')} />)}<span className="ml-1">{t.n} de 4 focos</span></p>
  </div>;
}
