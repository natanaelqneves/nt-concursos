import { useState } from 'react';
import { ExternalLink, Pause, Play, SkipBack, SkipForward, Volume2, X } from 'lucide-react';
import { SPOTIFY, TESTE } from '../config.js';
import { mudar, useEstado } from '../estado.js';
import { FAIXAS, alternar, faixaAtual, pausar, tocar, trocarFaixa, useSom, volume } from '../som.js';
import { Marcar, cx, estiloBotao } from './base.jsx';

export function Onda({ ativa, className }) {
  return <span aria-hidden className={cx('flex h-5 items-end gap-0.5', className)}>{[0, 1, 2, 3].map(i => <span key={i} className={cx('w-1 rounded-full bg-current', ativa && 'onda')} style={{ height: ['55%', '100%', '70%', '40%'][i], animationDelay: `${i * -190}ms` }} />)}</span>;
}
export const BotaoTocar = ({ className }) => {
  const { tocando } = useSom();
  return <button type="button" onClick={alternar} aria-label={tocando ? 'Pausar som' : 'Tocar som'} className={cx('grid size-12 shrink-0 place-items-center rounded-full bg-btn text-onbtn transition hover:brightness-110 active:scale-95', className)}>{tocando ? <Pause className="size-5 fill-current" /> : <Play className="size-5 translate-x-px fill-current" />}</button>;
};
export function Faixas({ className }) {
  const S = useEstado(), som = useSom(), atual = faixaAtual(S);
  return <ul className={cx('grid gap-2', className)}>{FAIXAS.map(f => {
    const esta = f.id === atual.id, toca = esta && som.tocando;
    return <li key={f.id}><button type="button" aria-pressed={toca} onClick={() => toca ? pausar() : tocar(f.id)} className={cx('flex min-h-16 w-full items-center gap-4 rounded-xl border px-4 py-2 text-left transition hover:border-pen', esta ? 'border-pen bg-tint' : 'border-line bg-bg')}>
      <span className={toca ? 'text-pen' : 'text-soft'}>{toca ? <Onda ativa /> : <Play aria-hidden className="size-5" />}</span>
      <span><strong className="block font-semibold">{f.n}</strong><span className="text-sm text-soft">{f.d}</span></span>
    </button></li>;
  })}</ul>;
}
export function Volume() {
  const S = useEstado(), { semVolume } = useSom();
  if (semVolume) return <p className="flex min-h-11 items-center gap-3 text-sm text-soft"><Volume2 aria-hidden className="size-5 shrink-0" />Neste aparelho, ajuste o volume pelos botões laterais.</p>;
  return <label className="flex min-h-11 items-center gap-3 text-soft"><Volume2 aria-hidden className="size-5 shrink-0" /><span className="sr-only">Volume</span><input type="range" min="0" max="1" step="0.05" value={S.som.vol} onChange={e => volume(+e.target.value)} className="w-full min-w-0 max-w-60" /><span aria-hidden className="w-11 shrink-0 text-right text-sm tabular-nums">{Math.round(S.som.vol * 100)}%</span></label>;
}
// Som escolhido e volume, logo abaixo do relógio.
export function SomDoFoco() {
  const S = useEstado();
  return <div className="mt-5 flex items-center gap-4 rounded-xl border border-line bg-bg p-3"><BotaoTocar /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{faixaAtual(S).n}</p><Volume /></div></div>;
}
export const ComPomodoro = () => { const S = useEstado(); return <Marcar checked={S.som.foco} onChange={e => mudar(N => { N.som.foco = e.target.checked; })}>Tocar no foco e parar na pausa do pomodoro</Marcar>; };

// Barra fixa: aparece quando algum som foi ligado e segue a pessoa por todas as páginas.
export function BarraSom({ fechar }) {
  const S = useEstado(), som = useSom(), f = faixaAtual(S);
  return <div className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-line bg-side p-2 shadow-xl shadow-black/25">
    <BotaoTocar className="size-11" />
    <p className="min-w-0 flex-1 px-2 leading-tight"><strong className="block truncate">{f.n}</strong><span className="text-sm text-soft">{som.erro || (som.tocando ? 'Tocando' : 'Pausado')}</span></p>
    {FAIXAS.length > 1 && <><button type="button" aria-label="Som anterior" onClick={() => trocarFaixa(-1)} className="grid size-11 place-items-center text-soft hover:text-ink"><SkipBack className="size-5" /></button><button type="button" aria-label="Próximo som" onClick={() => trocarFaixa(1)} className="grid size-11 place-items-center text-soft hover:text-ink"><SkipForward className="size-5" /></button></>}
    <button type="button" aria-label="Fechar player" onClick={() => { pausar(); fechar(); }} className="grid size-11 place-items-center text-soft hover:text-ink"><X className="size-5" /></button>
  </div>;
}

const playlist = SPOTIFY.match(/^https:\/\/open\.spotify\.com\/(?:intl-\w+\/)?(playlist|album|track|artist)\/(\w+)/);
// O player do Spotify só carrega depois do toque, para não enviar dados ao Spotify sem a pessoa pedir.
export function Spotify() {
  const [aberto, setAberto] = useState(false);
  if (!playlist) return TESTE ? <p className="rounded-xl border border-dashed border-line p-4 text-soft">Lugar reservado para as músicas do Suno e para a playlist do Spotify. No site publicado, esta caixa só aparece quando houver link.</p> : null;
  return <div>
    {aberto
      ? <iframe title="Playlist do NT Concursos no Spotify" src={`https://open.spotify.com/embed/${playlist[1]}/${playlist[2]}`} width="100%" height="352" className="rounded-xl" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />
      : <button type="button" className={estiloBotao.borda} onClick={() => { pausar(); setAberto(true); }}>Carregar playlist do Spotify aqui</button>}
    <a className={estiloBotao.texto} href={SPOTIFY} target="_blank" rel="noopener">Abrir no Spotify<ExternalLink aria-hidden className="size-4" /></a>
    <p className="text-sm text-soft">Sem entrar na sua conta do Spotify, pode tocar só um trecho de cada música. Este player para quando você sai da página.</p>
  </div>;
}
