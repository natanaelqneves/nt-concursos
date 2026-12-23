// Página de entrada.
import { useState } from 'react';
import { ArrowRight, Check, Cloud, RotateCw } from 'lucide-react';
import PLANILHAS from '../dados/planilhas.json';
import RESUMOS from '../dados/apostilas.json';
import PROMPTS from '../dados/prompts.json';
import { Revela, cx, estiloBotao } from '../pecas/base.jsx';
import FolhaResposta from '../pecas/FolhaResposta.jsx';
import { Notebooks } from '../pecas/Pagina.jsx';
import { CartoesPerfil, PERFIS } from '../pecas/Perfis.jsx';
import { BotaoTocar, Onda } from '../pecas/Player.jsx';
import { arquivo } from '../config.js';
import { VISIVEL } from '../conta.js';
import { inicial, mudar, useEstado } from '../estado.js';
import { APOSTILAS, ARTIGOS, GRUPOS, PAGINAS, RESSALVA, TOPO, TOTAL } from '../ferramentas.js';
import { Elo } from '../rotas.jsx';
import { SONS, faixaAtual, tocar, useSom } from '../som.js';

const VAZIO = inicial();
const H2 = p => <h2 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl" {...p} />;
const Seta = ({ para, children }) => <Elo para={para} className="group/seta inline-flex min-h-11 items-center gap-2 font-semibold text-pen underline-offset-4 hover:underline">{children}<ArrowRight aria-hidden className="size-4 transition group-hover/seta:translate-x-1" /></Elo>;

function Entrada() {
  return <section className="relative overflow-hidden"><div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-full bg-linear-to-b from-tint to-bg" />
    <div className="miolo grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-20">
      <div><h1 className="text-[clamp(2.6rem,7vw,4.6rem)] leading-[1.02] font-extrabold tracking-tight">Estude respondendo, não só relendo.</h1>
        <p className="mt-5 max-w-xl text-lg text-soft sm:text-xl">{TOTAL} ferramentas grátis para concurseiros: simulado, revisões, flashcards, cronograma e foco com som, em um lugar só.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Elo para="estudar" className={cx(estiloBotao.cheio, 'min-h-13 px-6 text-lg')}>Começar a estudar</Elo><Elo para="perfil" className={cx(estiloBotao.borda, 'min-h-13 px-6 text-lg')}>Descobrir meu perfil</Elo></div></div>
      <FolhaResposta />
    </div></section>;
}
function Evidencia() {
  return <section className="miolo py-16 sm:py-24"><Revela><H2>Comece pelo que mais ajuda</H2><p className="mt-3 max-w-2xl text-lg text-soft">Estas três usam as técnicas com maior evidência nos estudos sobre aprendizagem: testar a memória e espaçar as revisões.</p></Revela>
    <ul className="mt-10 border-t border-line">{TOPO.map(([k, numero, texto], i) => { const P = PAGINAS[k]; return <Revela as="li" key={k} espera={i * 80}><Elo para={k} className="group grid items-center gap-x-8 gap-y-2 border-b border-line py-6 transition hover:bg-tint sm:grid-cols-[14rem_1fr_auto] sm:px-4"><span className="text-4xl font-bold tracking-tight text-pen">{numero}</span><span><strong className="flex items-center gap-2 text-xl"><P.i aria-hidden className="size-5 text-soft" />{P.n}</strong><span className="mt-1 block text-soft">{texto}</span></span><ArrowRight aria-hidden className="size-6 text-soft transition group-hover:translate-x-1 group-hover:text-pen max-sm:hidden" /></Elo></Revela>; })}</ul>
    <p className="mt-4 max-w-2xl text-sm text-soft">{RESSALVA}</p></section>;
}
const linha = 'flex items-center justify-between gap-3 rounded-lg bg-bg px-4 py-3';
const DIA = [
  ['revisoes', 'Veja o que revisar', 'O site avisa quais assuntos voltam hoje, em 1, 7 e 30 dias.', <div className="grid gap-2"><p className={linha}>Crase<span className="text-sm whitespace-nowrap text-pen">2ª revisão</span></p><p className={linha}>Direitos fundamentais<span className="text-sm whitespace-nowrap text-pen">1ª revisão</span></p></div>],
  ['pomodoro', 'Estude com foco', 'Relógio com pausas e som de fundo. O tempo entra sozinho no registro.', <div className="flex items-center justify-between gap-4 text-pen"><span className="text-5xl font-bold text-ink tabular-nums">25:00</span><Onda className="h-9 scale-150" /></div>],
  ['simulado', 'Responda questões', 'Marque no cartão, cronometre e corrija com o desconto da sua banca.', <div className="grid gap-2">{[2, 0, 3].map((c, i) => <p key={i} aria-hidden className="flex items-center gap-2">{[...'ABCDE'].map((l, j) => <span key={l} className={cx('grid size-9 place-items-center rounded-full border-2 text-sm font-semibold', j === c ? 'border-btn bg-btn text-onbtn' : 'border-line text-soft')}>{l}</span>)}</p>)}</div>],
  ['erros', 'Anote o que errou', 'Guarde o motivo e a regra certa. A questão só sai da lista depois de 2 acertos.', <div className="rounded-lg bg-bg p-4"><p className="text-bad line-through">Cheguei à pé.</p><p className="mt-1 font-medium">Antes de palavra masculina não há crase.</p><p className="mt-2 flex items-center gap-2 text-sm text-soft"><RotateCw aria-hidden className="size-4" />Volta amanhã</p></div>],
  ['painel', 'Acompanhe a evolução', 'Descubra a matéria que mais precisa de atenção e ajuste a semana.', <div aria-hidden className="flex h-28 items-end gap-2">{[38, 46, 44, 58, 63, 71].map((h, i) => <span key={i} className={cx('flex-1 rounded-t-md', i === 5 ? 'bg-pen' : 'bg-line')} style={{ height: `${h * 1.3}%` }} />)}</div>],
];
function UmDia() {
  return <section className="border-y border-line bg-side py-16 sm:py-24"><div className="miolo"><Revela><H2>Um dia de estudo, do começo ao fim</H2></Revela>
    <ol className="mt-10 grid gap-10 sm:gap-14">{DIA.map(([k, t, d, amostra], i) => <Revela as="li" key={k} className="relative grid items-center gap-5 pl-14 sm:pl-20 lg:grid-cols-2 lg:gap-16">
      <span aria-hidden className="absolute top-0 left-0 grid size-10 place-items-center rounded-full bg-btn font-bold text-onbtn sm:size-12 sm:text-lg">{i + 1}</span>{i < DIA.length - 1 && <span aria-hidden className="absolute top-12 -bottom-8 left-5 border-l-2 border-dashed border-line sm:top-14 sm:-bottom-12 sm:left-6" />}
      <div><h3 className="text-2xl font-bold">{t}</h3><p className="mt-2 max-w-md text-soft">{d}</p><Seta para={k}>Abrir {PAGINAS[k].n}</Seta></div>
      <div className="rounded-2xl border border-line bg-sheet p-5">{amostra}</div></Revela>)}</ol></div></section>;
}
function Todas() {
  return <section className="miolo py-16 sm:py-24"><Revela><H2>Tudo para organizar seus estudos</H2><p className="mt-3 max-w-2xl text-lg text-soft">Cada ferramenta explica como se usa e como aplicar na sua rotina.</p></Revela>
    <div className="mt-10 grid gap-10 lg:grid-cols-3">{GRUPOS.slice(0, 3).map(([g, ks], i) => <Revela key={g} espera={i * 90}><h3 className="border-b border-line pb-2 text-lg font-bold">{g}</h3><ul className="mt-2">{ks.map(k => { const P = PAGINAS[k]; return <li key={k}><Elo para={k} className="flex min-h-14 items-center gap-3 rounded-lg px-2 py-1.5 transition hover:bg-tint"><P.i aria-hidden className="size-6 shrink-0 text-pen" strokeWidth={1.7} /><span><strong className="block leading-tight font-semibold">{P.n}</strong><span className="text-sm text-soft">{P.s(VAZIO)[0]}</span></span></Elo></li>; })}</ul></Revela>)}</div></section>;
}
function Perfis() {
  const [k, setK] = useState('audio'), p = PERFIS[k];
  return <section className="border-y border-line bg-side py-16 sm:py-24"><div className="miolo"><Revela><H2>Que tipo de concurseiro é você?</H2><p className="mt-3 max-w-2xl text-lg text-soft">Escolha um jeito de estudar e veja por onde começar. É uma preferência, não um limite.</p></Revela>
    <Revela className="mt-8 grid items-start gap-6 lg:grid-cols-[3fr_2fr]"><CartoesPerfil valor={[k]} mudar={setK} /><div aria-live="polite" className="rounded-2xl bg-papel p-6 text-tinta lg:sticky lg:top-24"><h3 className="text-xl font-bold">{p.n}</h3><p className="mt-3">{p.c}</p><h4 className="mt-4 font-bold">Transforme em treino</h4><p className="mt-1">{p.a}</p><Elo para="perfil" onClick={() => mudar(S => { if (!S.pf.includes(k)) S.pf.push(k); })} className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-caneta px-5 font-semibold text-papel hover:brightness-125">Usar este perfil</Elo></div></Revela></div></section>;
}
function Som() {
  const S = useEstado(), som = useSom(), atual = faixaAtual(S);
  return <section className="miolo py-16 sm:py-24"><Revela className="grid items-center gap-8 rounded-3xl bg-fill p-6 text-white sm:p-10 lg:grid-cols-2 lg:gap-14 [&_:focus-visible]:outline-white">
    <div><h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Som que segue você pelo site</h2><p className="mt-3 text-lg opacity-85">Ligue agora e continue lendo. No pomodoro, ele toca no foco e para na pausa.</p></div>
    <div><div className="flex items-center gap-5"><BotaoTocar className="size-20 bg-white! text-black! [&_svg]:size-8" /><div><p className="text-2xl font-bold">{atual.n}</p><p className="opacity-85">{som.erro || (som.tocando ? 'Tocando' : atual.d)}</p></div><Onda ativa={som.tocando} className="ml-auto h-8" /></div>
      <div className="mt-6 flex flex-wrap gap-2">{SONS.map(f => <button key={f.id} type="button" aria-pressed={f.id === atual.id} onClick={() => tocar(f.id)} className="min-h-11 rounded-full border border-white/40 px-4 font-medium transition hover:border-white aria-pressed:bg-white aria-pressed:text-black">{f.n}</button>)}</div></div>
  </Revela></section>;
}
function Baixar() {
  return <section className="miolo pb-16 sm:pb-24"><Revela><H2>Baixe e estude onde quiser</H2></Revela>
    <Revela className="mt-8 grid gap-4 lg:grid-cols-[3fr_2fr]"><div className="rounded-2xl border border-line bg-sheet p-6"><h3 className="text-xl font-bold">3 apostilas de base</h3><p className="mt-1 text-soft">Português, matemática e raciocínio lógico, com 40 questões comentadas em cada uma.</p>
      <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5">{APOSTILAS.map((a, i) => <Elo key={a.n} para="apostilas" title={RESUMOS[i]} className="transition hover:-translate-y-1.5"><img src={arquivo(a.capa)} alt={`Apostila de ${a.n}`} width="400" height="566" loading="lazy" className="h-auto w-full rounded-md" /></Elo>)}</div><div className="mt-4"><Seta para="apostilas">Ver apostilas</Seta></div></div>
      <div className="grid gap-4"><div className="rounded-2xl border border-line bg-sheet p-6"><h3 className="text-xl font-bold">{PLANILHAS.length} planilhas de Excel</h3><ul className="mt-3 grid gap-2">{PLANILHAS.map(p => <li key={p.f} className="flex gap-2 text-soft"><Check aria-hidden className="mt-0.5 size-5 shrink-0 text-pen" />{p.n}</li>)}</ul><div className="mt-2"><Seta para="planilhas">Ver planilhas</Seta></div></div>
        <div className="rounded-2xl border border-line bg-sheet p-6"><h3 className="text-xl font-bold">{PROMPTS.length} prompts de estudo</h3><p className="mt-1 text-soft">Para usar no ChatGPT, Gemini ou Claude com os dados do seu concurso.</p><Seta para="prompts">Ver prompts</Seta></div></div></Revela></section>;
}
const LER = ['cada-um-no-seu-tempo', 'reprovei-de-novo', 'voltar-a-estudar', 'isencao-da-taxa'];
function Leituras() {
  return <section className="border-t border-line bg-side py-16 sm:py-24"><div className="miolo grid gap-x-16 gap-y-8 lg:grid-cols-[2fr_3fr]"><Revela><H2>Cada um passa no seu tempo</H2><p className="mt-3 max-w-md text-lg text-soft">Textos para continuar quando a aprovação demora e para não perder a prova por causa da taxa.</p><div className="mt-3"><Seta para="artigos">Ver os {Object.keys(ARTIGOS).length} artigos</Seta></div></Revela>
    <Revela as="ul" className="border-t border-line">{LER.map(k => <li key={k}><Elo para={k} className="group flex items-center gap-4 border-b border-line py-4 transition hover:text-pen"><span className="flex-1"><strong className="block text-lg leading-snug font-semibold">{ARTIGOS[k].t}</strong><span className="text-sm text-soft">{ARTIGOS[k].min} minutos de leitura</span></span><ArrowRight aria-hidden className="size-5 shrink-0 text-soft transition group-hover:translate-x-1 group-hover:text-pen" /></Elo></li>)}</Revela></div></section>;
}
function ContaGratis() {
  return <section className="border-y border-line bg-side py-16 sm:py-20"><Revela className="miolo flex flex-wrap items-center gap-x-10 gap-y-6"><Cloud aria-hidden className="size-16 text-pen" strokeWidth={1.3} /><div className="min-w-64 flex-1"><H2>Comece no celular, continue no computador</H2><p className="mt-3 max-w-xl text-lg text-soft">Com a conta grátis, seu progresso fica salvo e aparece em qualquer aparelho em que você entrar.</p></div><Elo para="conta" className={cx(estiloBotao.cheio, 'min-h-13 px-6 text-lg')}>Criar conta grátis</Elo></Revela></section>;
}
export default function Inicio() {
  return <><Entrada /><Evidencia /><UmDia /><Todas /><Perfis /><Som /><Baixar /><Leituras />{VISIVEL && <ContaGratis />}<Notebooks className="miolo py-16 sm:py-24" /></>;
}
