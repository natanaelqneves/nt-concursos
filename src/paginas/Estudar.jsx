import { ArrowRight } from 'lucide-react';
import { Moldura, Notebooks } from '../pecas/Pagina.jsx';
import SeuConcurso from '../pecas/SeuConcurso.jsx';
import { cx } from '../pecas/base.jsx';
import { useEstado, useMontado } from '../estado.js';
import { GRUPOS, PAGINAS, TOPO } from '../ferramentas.js';
import { cartoesHoje, contagem, errosHoje, minutosHoje, pct, plural, revHoje, tempo } from '../logica.js';
import { Elo } from '../rotas.jsx';

function resumo(S) {
  const r = revHoje(S).length, e = errosHoje(S).length, c = cartoesHoje(S).length, m = minutosHoje(S);
  return [
    ['revisoes', 'Revisar', r ? plural(r, 'assunto', 'assuntos') : S.rv.length ? 'Em dia' : 'Agendar a primeira', r],
    ['erros', 'Refazer erros', e ? plural(e, 'questão', 'questões') : S.err.length ? 'Em dia' : 'Anotar o primeiro', e],
    ['flashcards', 'Flashcards', c ? plural(c, 'cartão', 'cartões') : S.fc.length ? 'Em dia' : 'Criar cartões', c],
    ['pomodoro', 'Tempo de foco', m ? tempo(m) : 'Começar agora'],
    ['edital', 'Edital', S.ed.length ? `${pct(S.ed)}% concluído` : 'Cadastrar assuntos'],
  ];
}
export default function Estudar() {
  const S = useEstado(), montado = useMontado(), falta = montado && contagem(S.d.prova);
  return <Moldura>
    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Seu dia de estudo</h1>{falta && <p className="mt-2 text-lg font-semibold text-pen">{falta}</p>}
    <ul className="mt-6 overflow-hidden rounded-2xl border border-line bg-sheet">{resumo(S).map(([k, n, t, pendente]) => { const P = PAGINAS[k]; return <li key={k} className="border-t border-line first:border-0"><Elo para={k} className="flex min-h-16 items-center gap-4 px-4 py-2 transition hover:bg-tint sm:px-6"><P.i aria-hidden className="size-6 shrink-0 text-pen" strokeWidth={1.7} /><span className="flex-1 font-medium">{n}</span><span className={cx('text-right', pendente ? 'rounded-full bg-btn px-3 py-1 font-semibold text-onbtn' : 'text-soft')}>{t}</span><ArrowRight aria-hidden className="size-5 text-soft max-sm:hidden" /></Elo></li>; })}</ul>
    {GRUPOS.map(([g, ks]) => <section key={g} className="mt-10"><h2 className="mb-3 text-xl font-bold">{g}</h2><ul className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">{ks.map(k => { const P = PAGINAS[k], [t, ativo] = P.s(S); return <li key={k}><Elo para={k} className="flex h-full flex-col rounded-2xl border border-line bg-sheet p-4 transition hover:-translate-y-0.5 hover:border-pen"><P.i aria-hidden className="size-7 text-pen" strokeWidth={1.6} /><strong className="mt-3 leading-tight font-semibold">{P.n}</strong><span className={cx('mt-1 text-sm', ativo ? 'font-semibold text-pen' : 'text-soft')}>{t}</span>{TOPO.some(x => x[0] === k) && <span className="mt-auto pt-3 text-xs font-semibold text-mk">Maior evidência</span>}</Elo></li>; })}</ul></section>)}
    <div className="mt-10"><SeuConcurso /></div>
    <Notebooks className="mt-12" />
  </Moldura>;
}
