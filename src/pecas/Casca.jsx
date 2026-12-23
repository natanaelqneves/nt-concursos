// Estrutura fixa do site: topo, menu lateral, barra do celular, player, avisos e rodapé.
import { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import { ClipboardCheck, House, Menu, Palette, Newspaper, RotateCw, Search, Timer, UserRound, X } from 'lucide-react';
import PROMPTS from '../dados/prompts.json';
import MATERIAIS from '../dados/materiais.json';
import { OBRIGATORIA, VISIVEL, conectada, iniciarConta, useConta } from '../conta.js';
import { TESTE } from '../config.js';
import { aviso, mudar, useAviso, useEstado, useMontado } from '../estado.js';
import { ARTIGOS, GRUPOS, OUTRAS, PAGINAS, TEMAS, titulo } from '../ferramentas.js';
import { norm, relogio, restante } from '../logica.js';
import { vigiar } from '../pomodoro.js';
import { Elo, Tela, useAdiantar, usePagina } from '../rotas.jsx';
import { useSom } from '../som.js';
import { cx, estiloBotao, useAgora } from './base.jsx';
import { BarraSom } from './Player.jsx';

// O símbolo é src/marca/icone.svg ou .png: trocar o arquivo troca no topo e na aba do navegador.
const [ICONE] = Object.values(import.meta.glob('../marca/icone.*', { eager: true, import: 'default', query: '?url' }));
const Marca = ({ onClick }) => <Elo para="inicio" onClick={onClick} className="flex min-h-11 items-center gap-2.5 text-lg font-bold tracking-tight whitespace-nowrap"><img src={ICONE} alt="" width="34" height="34" className="size-8.5 object-contain" /><span className="marca-nome">NT Concursos</span></Elo>;

function Navegacao({ id, ir }) {
  const item = (k, Icone, n) => <li key={k}><Elo para={k} onClick={ir} aria-current={k === id || (k === 'artigos' && ARTIGOS[id]) ? 'page' : undefined} className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-soft transition hover:bg-tint hover:text-ink aria-[current]:bg-tint aria-[current]:font-semibold aria-[current]:text-pen"><Icone aria-hidden className="size-5 shrink-0" />{n}</Elo></li>;
  return <nav aria-label="Ferramentas"><ul>{item('estudar', House, 'Meu dia')}{item('artigos', Newspaper, 'Artigos')}{item('conta', UserRound, VISIVEL ? 'Minha conta' : 'Backup')}</ul>{GRUPOS.map(([g, ks]) => <div key={g}><h2 className="mt-4 mb-1 px-3 text-sm font-semibold text-soft">{g}</h2><ul>{ks.map(k => item(k, PAGINAS[k].i, PAGINAS[k].n))}</ul></div>)}</nav>;
}
function Painel({ rotulo, botao, lado, children }) {
  const [aberto, setAberto] = useState(false);
  return <Dialog.Root open={aberto} onOpenChange={setAberto}><Dialog.Trigger asChild>{botao}</Dialog.Trigger><Dialog.Portal>
    <Dialog.Overlay asChild><m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 bg-black/60" /></Dialog.Overlay>
    <Dialog.Content asChild aria-describedby={undefined}><m.div initial={lado ? { x: 40, opacity: 0 } : { y: -16, opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} transition={{ duration: .22, ease: 'easeOut' }}
      className={cx('fixed z-50 overflow-y-auto overscroll-contain bg-side p-4 text-ink', lado ? 'inset-y-0 right-0 w-80 max-w-[88vw] border-l border-line' : 'inset-x-3 top-3 mx-auto max-h-[85dvh] max-w-xl rounded-2xl border border-line')}>
      <div className="mb-3 flex items-center justify-between"><Dialog.Title className="text-lg font-bold">{rotulo}</Dialog.Title><Dialog.Close aria-label="Fechar" className="grid size-11 place-items-center text-soft hover:text-ink"><X className="size-5" /></Dialog.Close></div>
      {children(() => setAberto(false))}
    </m.div></Dialog.Content>
  </Dialog.Portal></Dialog.Root>;
}
function Busca({ fechar }) {
  const [q, setQ] = useState('');
  const n = norm(q.trim());
  const achados = n && [
    ...Object.entries(PAGINAS).filter(([, p]) => norm(`${p.n} ${p.t}`).includes(n)).map(([k, p]) => [k, '', p.n, p.t]),
    ...PROMPTS.filter(p => norm(`${p.titulo} ${p.quando}`).includes(n)).slice(0, 6).map(p => ['prompts', p.id, p.titulo, `Prompt: ${p.quando}`]),
    ...Object.entries(ARTIGOS).filter(([, a]) => norm(`${a.t} ${a.d}`).includes(n)).map(([k, a]) => [k, '', a.t, 'Artigo']),
    ...MATERIAIS.filter(x => norm(x.n).includes(n)).map(x => ['materiais', '', x.n, 'Material de apoio']),
  ];
  return <>
    <input type="search" className="campo" aria-label="Buscar no site" placeholder="Ex.: redação, lei, tablet" autoFocus value={q} onChange={e => setQ(e.target.value)} />
    {achados && (achados.length ? <ul className="mt-2">{achados.map(([k, p, t, d]) => <li key={k + p + t}><Elo para={k} prompt={p} onClick={fechar} className="block rounded-lg px-3 py-2.5 hover:bg-tint"><strong className="block font-semibold">{t}</strong><span className="text-sm text-soft">{d}</span></Elo></li>)}</ul>
      : <p className="mt-4 text-soft">Nada encontrado. Tente uma palavra, como "redação", "lei" ou "tablet".</p>)}
  </>;
}
function Temas() {
  const { tema = 'escuro' } = useEstado();
  return <div role="group" aria-label="Temas" className="grid grid-cols-2 gap-2">{TEMAS.map(([k, n, a, b]) => <button key={k} type="button" aria-pressed={tema === k} onClick={() => mudar(S => { S.tema = k; })} className="flex min-h-12 items-center gap-3 rounded-xl border border-line px-3 text-left hover:border-pen aria-pressed:border-pen aria-pressed:bg-tint aria-pressed:font-semibold"><span aria-hidden className="size-6 shrink-0 rounded-full border border-soft" style={{ background: `linear-gradient(90deg,${a} 50%,${b} 50%)` }} />{n}</button>)}</div>;
}
function Relogio() {
  const { t } = useEstado(), montado = useMontado();
  useAgora(!!t.end);
  if (!montado || !t.end) return null;
  return <Elo para="pomodoro" aria-label="Pomodoro em andamento" className="tempo-topo flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-tint px-3 font-semibold whitespace-nowrap text-pen tabular-nums"><Timer aria-hidden className="size-4" />{relogio(restante(t))}</Elo>;
}
function Topo({ id, largo }) {
  const c = useConta(), dentro = conectada(c), icone = 'grid size-11 place-items-center rounded-lg text-soft hover:bg-tint hover:text-ink';
  return <header className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur-sm"><div className={cx('flex h-16 items-center gap-1', largo ? 'miolo' : 'px-4 lg:px-8')}>
    <div className={cx('mr-auto', !largo && 'lg:invisible')}><Marca /></div>
    <Relogio />
    <Painel rotulo="Buscar" botao={<button type="button" aria-label="Buscar no site" className={icone}><Search className="size-5" /></button>}>{f => <Busca fechar={f} />}</Painel>
    <Painel rotulo="Escolher tema" botao={<button type="button" aria-label="Escolher tema" className={icone}><Palette className="size-5" /></button>}>{() => <Temas />}</Painel>
    <Elo para={largo ? 'estudar' : 'conta'} className={cx(largo ? estiloBotao.cheio : estiloBotao.borda, 'ml-2 max-sm:hidden')}>{largo ? 'Começar a estudar' : dentro ? 'Minha conta' : VISIVEL ? 'Criar conta grátis' : 'Backup'}</Elo>
    <Painel lado rotulo="Menu" botao={<button type="button" aria-label="Abrir menu" className={cx(icone, !largo && 'lg:hidden')}><Menu className="size-5" /></button>}>{f => <Navegacao id={id} ir={f} />}</Painel>
  </div></header>;
}
function BarraCelular({ id }) {
  const itens = [['estudar', House, 'Meu dia'], ['simulado', ClipboardCheck, 'Simulado'], ['revisoes', RotateCw, 'Revisões'], ['pomodoro', Timer, 'Foco']];
  return <nav aria-label="Atalhos" className="pointer-events-auto grid grid-cols-4 border-t border-line bg-side pb-[env(safe-area-inset-bottom)] lg:hidden">{itens.map(([k, Icone, n]) => <Elo key={k} para={k} aria-current={k === id ? 'page' : undefined} className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs text-soft aria-[current]:font-semibold aria-[current]:text-pen"><Icone aria-hidden className="size-5" />{n}</Elo>)}</nav>;
}
function Aviso() {
  const a = useAviso();
  return <div role="status">{a && <m.div key={a.texto} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-ink py-2 pr-2 pl-4 text-bg shadow-xl shadow-black/25"><p className="flex-1 py-1.5">{a.texto}</p>{a.desfazer && <button type="button" onClick={a.desfazer} className="min-h-11 rounded-lg px-3 font-semibold underline underline-offset-4">Desfazer</button>}<button type="button" aria-label="Fechar aviso" onClick={() => aviso(null)} className="grid size-11 place-items-center"><X className="size-5" /></button></m.div>}</div>;
}
function Rodape({ largo }) {
  const elo = (k, n) => <li key={k}><Elo para={k} className="inline-flex min-h-11 items-center text-soft underline-offset-4 hover:text-ink hover:underline">{n}</Elo></li>;
  return <footer className="mt-auto border-t border-line bg-side"><div className={cx('grid gap-8 py-10 sm:grid-cols-[2fr_1fr]', largo ? 'miolo' : 'px-4 lg:px-8')}>
    <div className="max-w-prose"><h2 className="font-bold">A IA erra. Confira a fonte.</h2><p className="mt-2 text-soft">Ela pode inventar artigo de lei, súmula e gabarito. Para legislação, confirme no site do Planalto antes de decorar.</p><p className="mt-4 text-soft">Site independente, sem vínculo com bancas ou órgãos públicos.</p></div>
    <ul>{elo('artigos', 'Artigos')}{elo('sobre', OUTRAS.sobre.t)}{elo('contato', 'Contato')}{elo('privacidade', 'Privacidade')}{elo('conta', VISIVEL ? 'Conta e backup' : 'Backup')}</ul>
  </div></footer>;
}
function Trava({ id, children }) {
  const c = useConta(), montado = useMontado(), livre = ['inicio', 'artigos', 'conta', 'sobre', 'contato', 'privacidade', '404'].includes(id) || !!ARTIGOS[id];
  if (!OBRIGATORIA || !montado || livre || conectada(c)) return children;
  return <div className="miolo py-16 text-center"><h1 className="text-3xl font-bold">Entre para usar esta ferramenta</h1><p className="mx-auto mt-3 mb-6 max-w-md text-soft">A conta é grátis e guarda seu progresso em qualquer aparelho.</p><Elo para="conta" className={estiloBotao.cheio}>Criar conta ou entrar</Elo></div>;
}
export default function Casca() {
  const id = usePagina(), S = useEstado(), som = useSom(), largo = id === 'inicio', [player, setPlayer] = useState(false), primeira = useRef(true), principal = useRef(null);
  useAdiantar();
  useEffect(vigiar, []);
  useEffect(iniciarConta, []);
  useEffect(() => { document.documentElement.dataset.tema = S.tema || 'escuro'; }, [S.tema]);
  useEffect(() => { if (som.tocando) setPlayer(true); }, [som.tocando]);
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    if (!TESTE) document.title = titulo(id);
    scrollTo(0, 0);
    principal.current?.focus({ preventScroll: true });
  }, [id]);
  return <LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">
    <a href="#conteudo" onClick={e => { e.preventDefault(); principal.current.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-btn focus:p-3 focus:text-onbtn">Ir para o conteúdo</a>
    <div className={cx('flex min-h-dvh flex-col', !largo && 'lg:pl-64')}>
      {!largo && <aside className="fixed inset-y-0 left-0 hidden w-64 overflow-y-auto border-r border-line bg-side px-3 py-2.5 lg:block"><div className="px-2 pb-3"><Marca /></div><Navegacao id={id} /></aside>}
      <Topo id={id} largo={largo} />
      <main id="conteudo" ref={principal} tabIndex={-1} className="flex-1 outline-none"><m.div key={id} initial={primeira.current ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .28, ease: 'easeOut' }}><Trava id={id}><Tela id={id} /></Trava></m.div></main>
      <Rodape largo={largo} />
      <div className={cx('pointer-events-none sticky bottom-0 z-40', !largo && 'lg:static')}>
        <div className={cx('mx-auto grid max-w-xl gap-2 px-3 pb-3', !largo && 'lg:fixed lg:right-6 lg:bottom-3 lg:w-96')}><Aviso />{player && <BarraSom fechar={() => setPlayer(false)} />}</div>
        {!largo && <BarraCelular id={id} />}
      </div>
    </div>
    <datalist id="materias">{S.ed.map(x => <option key={x.id} value={x.n} />)}</datalist>
  </MotionConfig></LazyMotion>;
}
