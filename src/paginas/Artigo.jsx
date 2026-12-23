// Um artigo: o texto vem de src/artigos/ em Markdown simples (títulos, listas, tabelas, links e negrito).
import { ArrowRight, ChevronLeft, Square } from 'lucide-react';
import { Anuncio, Moldura, Notebooks } from '../pecas/Pagina.jsx';
import { ARTIGOS, PAGINAS } from '../ferramentas.js';
import { Elo } from '../rotas.jsx';

const linha = t => t.split(/(\*\*.+?\*\*|\[[^\]]+\]\([^)]+\))/).map((x, i) => {
  if (i % 2 === 0) return x;
  if (x.startsWith('**')) return <strong key={i}>{linha(x.slice(2, -2))}</strong>;
  const [, nome, url] = x.match(/^\[(.+)\]\((.+)\)$/);
  return <a key={i} href={url} target="_blank" rel="noopener">{nome}</a>;
});
const celulas = l => l.split('|').slice(1, -1).map(x => x.trim());

function Bloco({ b }) {
  const ls = b.split('\n');
  if (b.startsWith('### ')) return <h2>{b.slice(4)}</h2>;
  if (b.startsWith('- [ ] ')) return <ul className="lista">{ls.map(l => <li key={l} className="flex gap-3"><Square aria-hidden className="mt-1 size-5 shrink-0 text-pen" />{linha(l.slice(6))}</li>)}</ul>;
  if (b.startsWith('- ')) return <ul>{ls.map(l => <li key={l}>{linha(l.slice(2))}</li>)}</ul>;
  if (/^\d+\. /.test(b)) return <ol>{ls.map(l => <li key={l}>{linha(l.replace(/^\d+\. /, ''))}</li>)}</ol>;
  if (b.startsWith('|')) {
    const topo = celulas(ls[0]);
    return <table role="table"><thead role="rowgroup"><tr role="row">{topo.map(x => <th key={x} role="columnheader" scope="col">{x}</th>)}</tr></thead><tbody role="rowgroup">{ls.slice(2).map(l => <tr key={l} role="row">{celulas(l).map((x, i) => <td key={i} role="cell" data-r={topo[i]}>{linha(x)}</td>)}</tr>)}</tbody></table>;
  }
  return <p>{linha(b)}</p>;
}
export default function Artigo({ id, texto }) {
  const a = ARTIGOS[id], blocos = texto.trim().split(/\n{2,}/).slice(1), quando = (a.revisado || a.data).split('-').reverse().join('/');
  return <Moldura className="max-w-3xl!">
    <article>
      <Elo para="artigos" className="-ml-1 inline-flex min-h-11 items-center gap-1 text-soft hover:text-ink"><ChevronLeft aria-hidden className="size-5" />Artigos</Elo>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{a.t}</h1>
      <p className="mt-3 text-sm text-soft">NT Concursos. Conferido em <time dateTime={a.revisado || a.data}>{quando}</time>. {a.min} minutos de leitura.</p>
      <div className="artigo mt-8 text-lg">{blocos.map((b, i) => <Bloco key={i} b={b} />)}</div>
      <p className="mt-10 border-t border-line pt-4 text-sm text-soft">Texto feito com ajuda de inteligência artificial, com as fontes nos links. Leis e regras mudam: antes de se inscrever, vale o que está no edital. Encontrou um erro? <Elo para="contato" className="text-pen underline underline-offset-4">Avise</Elo>.</p>
    </article>
    <section className="mt-10"><h2 className="text-xl font-bold">Coloque em prática</h2><ul className="mt-3 grid gap-3 sm:grid-cols-2">{a.usar.map(k => { const P = PAGINAS[k]; return <li key={k}><Elo para={k} className="flex h-full items-center gap-4 rounded-2xl border border-line bg-sheet p-4 transition hover:border-pen"><P.i aria-hidden className="size-7 shrink-0 text-pen" strokeWidth={1.6} /><span><strong className="block font-semibold">{P.t}</strong><span className="text-sm text-soft">{P.d}</span></span></Elo></li>; })}</ul></section>
    <section className="mt-10"><h2 className="text-xl font-bold">Leia também</h2><ul className="mt-2">{a.leia.map(k => <li key={k}><Elo para={k} className="flex min-h-14 items-center gap-3 border-b border-line py-3 font-medium hover:text-pen"><span className="flex-1">{ARTIGOS[k].t}</span><ArrowRight aria-hidden className="size-5 shrink-0 text-soft" /></Elo></li>)}</ul></section>
    <Anuncio />
    <Notebooks className="mt-12" />
  </Moldura>;
}
