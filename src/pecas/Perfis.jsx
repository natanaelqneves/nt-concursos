import { BookOpen, CirclePlay, Cpu, FileText, Headphones, PenLine } from 'lucide-react';
import DADOS from '../dados/perfis.json';
import { PAGINAS } from '../ferramentas.js';
import { prompt } from '../logica.js';
import { Elo } from '../rotas.jsx';
import { Caixa, estiloBotao } from './base.jsx';

const ICONES = { audio: Headphones, video: CirclePlay, pdf: FileText, livro: BookOpen, tec: Cpu, escritor: PenLine };
export const PERFIS = DADOS.perfis;
export const CartoesPerfil = ({ valor, mudar }) => <div role="group" aria-label="Perfis de concurseiro" className="grid grid-cols-2 gap-3 lg:grid-cols-3">{Object.entries(PERFIS).map(([k, p]) => {
  const Icone = ICONES[k];
  return <button key={k} type="button" aria-pressed={valor.includes(k)} onClick={() => mudar(k)} className="flex flex-col gap-1 rounded-2xl border border-line bg-sheet p-4 text-left transition hover:border-pen aria-pressed:border-pen aria-pressed:bg-tint sm:p-5"><Icone aria-hidden className="size-7 text-pen" strokeWidth={1.6} /><strong className="mt-2 text-lg">{p.n}</strong><span className="text-sm text-soft">{p.d}</span></button>;
})}</div>;
export function Recomendacao({ id }) {
  const p = PERFIS[id], bloco = (t, itens) => <div><h3 className="mb-2 font-semibold">{t}</h3><div className="flex flex-wrap gap-2">{itens}</div></div>;
  return <Caixa><h2 className="text-xl font-bold">Perfil {p.n}</h2>
    <div className="mt-4 grid gap-5 lg:grid-cols-2"><div><h3 className="mb-1 font-semibold">Comece assim</h3><p>{p.c}</p></div><div><h3 className="mb-1 font-semibold">Transforme em treino</h3><p>{p.a}</p></div>
      {bloco('Ferramentas', p.f.map(f => <Elo key={f} para={f} className={estiloBotao.borda}>{PAGINAS[f].n}</Elo>))}
      {bloco('Prompts', p.p.map(x => <Elo key={x} para="prompts" prompt={x} className={estiloBotao.borda}>{prompt(x).titulo}</Elo>))}</div>
    <p className="mt-5 text-soft">Material que combina: <Elo para="materiais" className="text-pen underline underline-offset-4">{p.m}</Elo></p></Caixa>;
}
