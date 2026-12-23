import { useState } from 'react';
import { Botao, Caixa, Escolha, Titulo, Vazio, cx } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { mudar, useEstado } from '../estado.js';
import { br, hoje, novoErro, sortear, uid } from '../logica.js';
import { Elo } from '../rotas.jsx';

export default function Mistura() {
  const S = useEstado(), [n, setN] = useState('10'), x = S.mix, feitas = x.filter(i => i.r != null).length, prontos = S.ed.flatMap(m => m.t.filter(t => t.T)).length;
  const salvar = () => mudar(N => {
    const por = {};
    N.mix.filter(i => i.r != null).forEach(i => { const b = por[i.m] ??= { q: 0, a: 0 }; b.q++; b.a += i.r; if (!i.r) N.err.push(novoErro({ q: `Treino misturado de ${br(hoje())}: ${i.a}`, m: i.m, a: i.a })); });
    Object.entries(por).forEach(([m, b]) => N.log.push({ id: uid(), d: hoje(), m, min: 0, ...b }));
    N.mix = [];
  }, 'Salvo no registro. Os erros foram para o caderno.');
  return <Pagina id="mistura" intro="O site sorteia assuntos que você já estudou e alterna a ordem. Você resolve uma questão de cada, no seu livro ou banco de questões, e marca o resultado aqui.">
    <Caixa>
      <div className="flex flex-wrap items-end gap-3"><Escolha r="Quantas questões" className="w-40" value={n} opcoes={[['10', '10'], ['20', '20'], ['30', '30']]} onChange={e => setN(e.target.value)} /><Botao tipo="cheio" disabled={prontos < 2} onClick={() => mudar(N => { N.mix = sortear(N, +n); }, feitas ? 'Novo treino sorteado.' : '')}>Sortear treino</Botao></div>
      {!x.length && <Vazio className="mt-4 text-soft">{prontos < 2 ? <>Você precisa de pelo menos 2 assuntos com T marcado no <Elo para="edital" className="text-pen underline underline-offset-4">Edital</Elo>. Agora tem {prontos}.</> : `${prontos} assuntos prontos para sortear.`}</Vazio>}
      {x.length > 0 && <><Titulo className="mt-6">{feitas} de {x.length} feitas</Titulo><ol>{x.map((i, k) => <li key={k} className="flex flex-wrap items-center gap-2 border-t border-line py-3"><div className="min-w-40 flex-1"><p className="font-medium">{k + 1}. {i.a}</p><p className="text-sm text-soft">{i.m}</p></div>
        {[[1, 'Acertei'], [0, 'Errei']].map(([v, t]) => <Botao key={v} aria-pressed={i.r === v} className={cx(i.r === v && 'border-pen! bg-tint! text-pen!')} onClick={() => mudar(N => { N.mix[k].r = i.r === v ? null : v; })}>{t}</Botao>)}</li>)}</ol><Botao tipo="cheio" className="mt-4" disabled={!feitas} onClick={salvar}>Salvar no registro</Botao></>}
    </Caixa>
  </Pagina>;
}
