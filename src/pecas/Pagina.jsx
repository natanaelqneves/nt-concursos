// Moldura das páginas de ferramenta: título, explicação, guia de uso, exemplo, perguntas e anúncio. Os notebooks aparecem só em Materiais.
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Laptop } from 'lucide-react';
import ESTUDOS from '../dados/estudos.json';
import GUIAS from '../dados/guias.json';
import MAIS from '../dados/mais.json';
import { ADSENSE, BLOCO } from '../config.js';
import { NOTEBOOKS, PAGINAS, RESSALVA, TOPO } from '../ferramentas.js';
import { Abre, Caixa, cx } from './base.jsx';

function Guia({ id }) {
  const g = GUIAS[id], e = ESTUDOS[id];
  if (!g) return null;
  return <Caixa className="mt-10"><h2 className="text-xl font-bold">Como usar e aplicar nos estudos</h2>
    <div className="mt-4 grid gap-6 lg:grid-cols-2">
      <div><h3 className="mb-2 font-semibold">Passo a passo</h3><ol className="grid list-decimal gap-2 pl-5 marker:font-semibold marker:text-pen">{g[0].map(x => <li key={x}>{x}</li>)}</ol></div>
      <div className="grid content-start gap-4"><div><h3 className="mb-1 font-semibold">Como aplicar</h3><p>{g[1]}</p></div>{g[2] && <div className="rounded-xl bg-tint p-4"><h3 className="mb-1 font-semibold">Exemplo</h3><p>{g[2]}</p></div>}</div>
    </div>
    {e && <Abre r="O que dizem os estudos" className="mt-4 border-t border-line pt-2"><p className="max-w-prose">{e[0]}</p><p className="mt-2 max-w-prose text-sm text-soft">Fonte: {e[1].map(([n, u], i) => <span key={u}>{i > 0 && '; '}<a className="text-pen underline underline-offset-4" href={u} target="_blank" rel="noopener">{n}</a></span>)}. {RESSALVA}</p></Abre>}
  </Caixa>;
}
// Exemplo resolvido e perguntas frequentes, em src/dados/mais.json.
export function Mais({ id }) {
  const m = MAIS[id];
  if (!m) return null;
  return <div className="mt-10 grid items-start gap-x-12 gap-y-8 lg:grid-cols-2">
    <section><h2 className="text-xl font-bold">{m.t}</h2>{m.p.map(x => <p key={x} className="mt-3 max-w-prose">{x}</p>)}</section>
    <section><h2 className="text-xl font-bold">Perguntas frequentes</h2><dl>{m.f.map(([q, r]) => <div key={q} className="mt-3 max-w-prose"><dt className="font-semibold">{q}</dt><dd className="mt-1 text-soft">{r}</dd></div>)}</dl></section>
  </div>;
}
export function Anuncio() {
  return ADSENSE && BLOCO ? <Espaco /> : null;
}
function Espaco() {
  useEffect(() => { try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* bloqueador de anúncio */ } }, []);
  return <aside aria-label="Publicidade" className="mt-10 border-y border-line py-4"><p className="mb-1 text-center text-sm text-soft">Publicidade</p><ins className="adsbygoogle block min-h-64" data-ad-client={ADSENSE} data-ad-slot={BLOCO} data-ad-format="auto" data-full-width-responsive="true" /></aside>;
}
export function Notebooks({ className }) {
  const trilho = useRef(null), [ponta, setPonta] = useState([true, false]);
  const medir = () => { const c = trilho.current; setPonta([c.scrollLeft < 8, c.scrollLeft + c.clientWidth > c.scrollWidth - 8]); };
  useEffect(() => { medir(); addEventListener('resize', medir); return () => removeEventListener('resize', medir); }, []);
  const andar = n => trilho.current.scrollBy({ left: n * trilho.current.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const seta = 'grid size-11 place-items-center rounded-full border border-line hover:border-pen hover:text-pen';
  return <section aria-label="Notebooks, publicidade" className={className}>
    <div className="flex items-end justify-between gap-4"><div><h2 className="text-2xl font-bold">Notebooks para estudar</h2><p className="mt-1 text-sm text-soft">Publicidade: links de afiliado do Mercado Livre. O site pode receber comissão pela compra.</p></div>
      <div className="flex gap-2 max-sm:hidden"><button type="button" aria-label="Anterior" disabled={ponta[0]} onClick={() => andar(-1)} className={seta}><ChevronLeft className="size-5" /></button><button type="button" aria-label="Próximo" disabled={ponta[1]} onClick={() => andar(1)} className={seta}><ChevronRight className="size-5" /></button></div></div>
    <ul ref={trilho} onScroll={medir} tabIndex={0} aria-label="Carrossel de notebooks" className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 [scrollbar-width:thin]">{NOTEBOOKS.map(x => <li key={x.url} className="flex w-60 shrink-0 snap-start flex-col rounded-2xl border border-line bg-sheet p-4">
      {x.foto ? <img src={x.foto} alt={x.n} loading="lazy" className="h-32 w-full rounded-lg bg-white object-contain" /> : <span aria-hidden className="grid h-32 place-items-center rounded-lg bg-tint text-pen"><Laptop className="size-14" strokeWidth={1.25} /></span>}
      <h3 className="mt-3 font-semibold">{x.n}</h3><p className="mb-3 text-sm text-soft">Veja modelo, preço e ficha técnica no anúncio.</p>
      <a href={x.url} target="_blank" rel="sponsored noopener" className="mt-auto inline-flex min-h-11 items-center gap-1 font-semibold text-pen underline-offset-4 hover:underline">Ver no Mercado Livre<ArrowRight aria-hidden className="size-4" /></a></li>)}</ul>
  </section>;
}
export const Moldura = ({ children, className }) => <div className={cx('mx-auto w-full max-w-6xl px-4 py-8 lg:px-8', className)}>{children}</div>;
export default function Pagina({ id, intro, children }) {
  const p = PAGINAS[id], topo = TOPO.some(x => x[0] === id);
  return <Moldura>
    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{p.t}</h1>
    <p className="mt-3 max-w-prose text-lg text-soft">{intro || p.d}</p>
    {topo && <p className="mt-3 inline-block rounded-full bg-tint px-3 py-1 text-sm font-semibold text-pen">Uma das três com maior evidência</p>}
    <div className="mt-8 grid gap-4">{children}</div>
    <Guia id={id} />
    <Mais id={id} />
    {id === 'materiais' && <Notebooks className="mt-12" />}
    <Anuncio />
  </Moldura>;
}
