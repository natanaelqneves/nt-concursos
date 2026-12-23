// Peças visuais usadas em todas as páginas.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export const cx = (...c) => c.filter(Boolean).join(' ');
const useAntesDePintar = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const BOTAO = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-center font-semibold no-underline transition active:scale-[.97]';
export const estiloBotao = {
  cheio: `${BOTAO} bg-btn text-onbtn hover:brightness-110`,
  borda: `${BOTAO} border border-line bg-sheet text-ink hover:border-pen hover:text-pen`,
  texto: 'inline-flex min-h-11 items-center gap-2 px-2 font-medium text-soft underline-offset-4 hover:text-ink hover:underline',
};
export const Botao = ({ tipo = 'borda', className, ...p }) => <button type="button" className={cx(estiloBotao[tipo], className)} {...p} />;
export const Caixa = ({ className, as: E = 'section', ...p }) => <E className={cx('rounded-2xl border border-line bg-sheet p-4 sm:p-6', className)} {...p} />;
export const Titulo = ({ className, ...p }) => <h2 className={cx('mb-4 text-xl font-bold', className)} {...p} />;
export const Vazio = p => <p className="text-soft" {...p} />;
export const Colunas = ({ className, ...p }) => <div className={cx('grid items-start gap-4 lg:grid-cols-2', className)} {...p} />;
export const Campo = ({ r, className, children }) => <label className={cx('grid min-w-0 gap-1 text-sm font-medium text-soft', className)}>{r}{children}</label>;
export const Texto = ({ r, className, ...p }) => <Campo r={r} className={className}><input className="campo" autoComplete="off" {...p} /></Campo>;
export const Area = ({ r, className, ...p }) => <Campo r={r} className={className}><textarea className="campo min-h-28" {...p} /></Campo>;
export const Escolha = ({ r, opcoes, className, ...p }) => <Campo r={r} className={className}><select className="campo" {...p}>{opcoes.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></Campo>;
export const Marcar = ({ children, className, ...p }) => <label className={cx('flex min-h-11 items-center gap-3', className)}><input type="checkbox" className="size-5 shrink-0" {...p} /><span>{children}</span></label>;

// Número: aceita digitação livre e só ajusta aos limites quando a pessoa sai do campo.
export function Numero({ r, valor, mudar, min = 0, max = 9999, inteiro = true, className, ...p }) {
  const [rascunho, setRascunho] = useState(null);
  const aplicar = () => {
    const n = parseFloat(String(rascunho ?? '').replace(',', '.'));
    if (rascunho !== null && !isNaN(n)) mudar(Math.min(max, Math.max(min, inteiro ? Math.round(n) : n)));
    setRascunho(null);
  };
  return <Campo r={r} className={className}><input className="campo" inputMode={inteiro ? 'numeric' : 'decimal'} value={rascunho ?? String(valor).replace('.', ',')} onChange={e => setRascunho(e.target.value)} onBlur={aplicar} onKeyDown={e => e.key === 'Enter' && e.target.blur()} {...p} /></Campo>;
}
export const Opcoes = ({ itens, valor, mudar, rotulo }) => (
  <div role="group" aria-label={rotulo} className="flex flex-wrap gap-2">
    {itens.map(([v, n]) => <button key={v} type="button" aria-pressed={v === valor} onClick={() => mudar(v)} className="min-h-11 rounded-full border border-line px-4 font-medium text-soft transition hover:border-pen hover:text-ink aria-pressed:border-pen aria-pressed:bg-tint aria-pressed:text-pen">{n}</button>)}
  </div>
);
export const Barra = ({ v, rotulo }) => <div role="progressbar" aria-label={rotulo} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-pen transition-[width] duration-500" style={{ width: `${v}%` }} /></div>;
export const Numeros = ({ itens }) => <dl className="flex flex-wrap gap-x-8 gap-y-4">{itens.filter(Boolean).map(([v, n]) => <div key={n} className="flex flex-col-reverse"><dt className="text-sm text-soft">{n}</dt><dd className="text-3xl font-bold tabular-nums">{v}</dd></div>)}</dl>;
export const Item = ({ titulo, sub, children }) => <li className="flex flex-wrap items-center gap-2 border-t border-line py-3 first:border-0"><div className="min-w-40 flex-1"><p className="font-medium">{titulo}</p>{sub && <p className="text-sm text-soft">{sub}</p>}</div>{children}</li>;
export const Excluir = ({ children = 'Excluir', ...p }) => <button type="button" className="min-h-11 px-2 text-sm text-soft underline underline-offset-4 hover:text-bad" {...p}>{children}</button>;
export const Abre = ({ r, className, children, ...p }) => <details className={cx('group/abre', className)} {...p}><summary className="flex min-h-11 items-center gap-2 font-semibold">{r}<ChevronDown aria-hidden className="size-5 shrink-0 text-soft transition group-open/abre:rotate-180" /></summary>{children}</details>;
export const Colunagem = ({ itens, max = 100 }) => (
  <div className="flex items-end gap-2">
    {itens.map(([rotulo, v, texto]) => <div key={rotulo} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-xs text-soft"><span className="tabular-nums">{texto}</span><span className="w-full max-w-12 rounded-t-md bg-pen transition-[height] duration-500" style={{ height: `${Math.max(2, v / max * 140)}px`, opacity: v ? 1 : .25 }} /><span>{rotulo}</span></div>)}
  </div>
);
// Mostra a seção com uma transição quando ela chega na tela. Sem script, ou para o Google, o conteúdo já está visível.
export function Revela({ espera = 0, className, as: E = 'div', ...p }) {
  const ref = useRef(null);
  useAntesDePintar(() => {
    const e = ref.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || e.getBoundingClientRect().top < innerHeight * .92) return;
    e.classList.add('revela');
    const o = new IntersectionObserver(([x]) => { if (!x.isIntersecting) return; o.disconnect(); e.classList.add('revelado'); e.offsetWidth; e.classList.remove('revela'); }, { rootMargin: '0px 0px -8% 0px' });
    o.observe(e);
    return () => { o.disconnect(); e.classList.remove('revela'); };
  }, []);
  return <E ref={ref} className={className} style={espera ? { '--espera': `${espera}ms` } : undefined} {...p} />;
}
export function useAgora(ligado, ms = 250) {
  const [, tique] = useState(0);
  useEffect(() => { if (!ligado) return; const i = setInterval(() => tique(x => x + 1), ms); return () => clearInterval(i); }, [ligado, ms]);
}
