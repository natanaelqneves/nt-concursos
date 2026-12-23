// Três questões de verdade em uma folha de respostas. A pessoa marca, confere e já entende a ideia do site.
import { useId, useState } from 'react';
import * as m from 'motion/react-m';
import { Elo } from '../rotas.jsx';
import { cx } from './base.jsx';

const QUESTOES = [
  { m: 'Português', p: 'Em qual frase a crase está correta?', o: ['Cheguei à pé ao trabalho.', 'Entreguei o documento à servidora.', 'Mostrei a prova à todos.'], c: 1, e: '“Servidora” é feminino e pede artigo: a + a = à. Não há crase antes de “pé”, masculino, nem de “todos”.' },
  { m: 'Matemática', p: 'Inscrição de R$ 200 com 15% de desconto. Quanto fica?', o: ['R$ 170', 'R$ 185', 'R$ 160'], c: 0, e: '15% de 200 é 30. Então, 200 − 30 = 170.' },
  { m: 'Raciocínio lógico', p: 'Qual é a negação de “Todo candidato estudou”?', o: ['Nenhum candidato estudou.', 'Todo candidato faltou.', 'Algum candidato não estudou.'], c: 2, e: 'Para negar “todo”, basta um que não: “algum não”.' },
];
export default function FolhaResposta() {
  const [n, setN] = useState(0), [r, setR] = useState([]), nome = useId();
  const q = QUESTOES[n], minha = r[n], fim = n === QUESTOES.length, acertos = r.filter((x, i) => x === QUESTOES[i].c).length;
  return <div className="relative rounded-2xl bg-papel p-5 pl-11 text-tinta shadow-2xl shadow-black/30 sm:p-7 sm:pl-14">
    {/* Marcas laterais de leitura óptica, como nas folhas de prova. */}
    <div aria-hidden className="absolute inset-y-6 left-3.5 flex w-3.5 flex-col justify-between sm:left-5">{Array.from({ length: 12 }, (_, i) => <span key={i} className="h-1.5 bg-tinta" />)}</div>
    <div className="flex items-center justify-between gap-3 border-b-2 border-tinta pb-3"><h2 className="font-bold">Folha de respostas</h2><p className="flex gap-1.5" aria-label={`Questão ${Math.min(n + 1, 3)} de 3`}>{QUESTOES.map((x, i) => <span key={x.m} className={cx('size-3.5 rounded-full border-2 border-caneta', r[i] != null && 'marcada bg-caneta')} />)}</p></div>
    <m.div key={n} initial={n ? { opacity: 0, x: 24 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: .25 }} className="flex min-h-88 flex-col pt-4" aria-live="polite">
      {fim ? <><p className="text-5xl font-bold tabular-nums">{acertos} de 3</p><p className="mt-3 text-lg">{acertos === 3 ? 'Acertou tudo. Agora faça isso com as questões da sua banca.' : 'Errar aqui é parte do treino: a questão que você erra é a que mais vale revisar.'}</p>
        <div className="mt-auto grid gap-2 pt-6"><Elo para="simulado" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-caneta px-4 font-semibold text-papel transition hover:brightness-125">Abrir o cartão de simulado</Elo><button type="button" className="min-h-11 font-medium underline underline-offset-4" onClick={() => { setN(0); setR([]); }}>Responder de novo</button></div></>
        : <><fieldset><legend className="w-full"><span className="text-sm font-medium opacity-75">{q.m}</span><span className="mt-1 block text-lg leading-snug font-semibold">{q.p}</span></legend>
          <div className="mt-3">{q.o.map((o, i) => {
            const certa = minha != null && i === q.c, errada = minha === i && i !== q.c;
            return <label key={o} className={cx('flex min-h-12 items-center gap-3 rounded-lg py-1.5 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-caneta', minha != null && !certa && !errada && 'opacity-60')}><input type="radio" className="sr-only" name={nome + n} checked={minha === i} disabled={minha != null} onChange={() => setR([...r, i])} /><span className={cx('grid size-9 shrink-0 place-items-center rounded-full border-2 font-semibold', minha === i ? 'marcada border-caneta bg-caneta text-papel' : certa ? 'border-caneta text-caneta' : 'border-traco')}>{'ABC'[i]}</span><span>{o}{certa && <strong className="text-caneta"> Certa</strong>}{errada && <strong className="text-[#a3211a]"> Errada</strong>}</span></label>;
          })}</div></fieldset>
          {minha == null && <p className="mt-auto pt-3 text-sm opacity-75">Marque uma alternativa para ver o comentário.</p>}
          {minha != null && <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-auto pt-3"><p className="text-sm">{q.e}</p><button type="button" onClick={() => setN(n + 1)} className="mt-3 min-h-12 w-full rounded-xl bg-caneta px-4 font-semibold text-papel transition hover:brightness-125">{n < 2 ? 'Próxima questão' : 'Ver resultado'}</button></m.div>}</>}
    </m.div>
  </div>;
}
