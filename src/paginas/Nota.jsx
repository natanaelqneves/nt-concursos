import { Botao, Caixa, Escolha, Excluir, Numero, Texto } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { mudar, useEstado } from '../estado.js';
import { calcularNota } from '../logica.js';
import { DESCONTOS } from './Simulado.jsx';

export default function Nota() {
  const S = useEstado(), N = S.nota, [nota, texto] = calcularNota(N);
  const campo = (i, k, v) => mudar(X => { X.nota.rows[i][k] = v; X.nota.ex = false; });
  return <Pagina id="nota" intro="Calcule sua nota com peso por matéria e desconto por erro. Confira no edital como a sua banca pontua.">
    <div className="grid items-start gap-4 lg:grid-cols-[2fr_3fr]">
      <Caixa className="lg:sticky lg:top-20"><p className="text-6xl font-bold tabular-nums">{nota}</p><p aria-live="polite" className="mt-2">{texto}</p><div className="mt-5 grid grid-cols-2 items-end gap-3"><Escolha r="Cada erro desconta" value={String(N.pen)} opcoes={DESCONTOS} onChange={e => mudar(X => { X.nota.pen = +e.target.value; })} /><Numero r="Mínimo ou corte (%)" max={100} inteiro={false} valor={N.min} mudar={v => mudar(X => { X.nota.min = v; })} /></div></Caixa>
      <Caixa><ul>{N.rows.map((r, i) => <li key={i} className="border-t border-line py-4 first:border-0 first:pt-0"><Texto r="Matéria" maxLength={60} value={r.n} onChange={e => campo(i, 'n', e.target.value)} /><div className="mt-2 grid grid-cols-4 gap-2">{[['q', 'Questões'], ['a', 'Acertos'], ['e', 'Erros'], ['p', 'Peso']].map(([k, l]) => <Numero key={k} r={l} inteiro={k !== 'p'} valor={r[k]} mudar={v => campo(i, k, v)} />)}</div><Excluir onClick={() => mudar(X => { X.nota.rows.splice(i, 1); }, 'Matéria excluída.')} /></li>)}</ul>
        <div className="mt-3 flex flex-wrap gap-2"><Botao tipo="cheio" onClick={() => mudar(X => { X.nota.rows.push({ n: '', q: 10, a: 0, e: 0, p: 1 }); })}>Adicionar matéria</Botao><Botao onClick={() => mudar(X => { X.nota.rows = [{ n: '', q: 10, a: 0, e: 0, p: 1 }]; X.nota.ex = false; }, 'Calculadora limpa.')}>Limpar tudo</Botao></div></Caixa>
    </div>
  </Pagina>;
}
