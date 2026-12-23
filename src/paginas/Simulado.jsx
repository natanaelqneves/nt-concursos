import { Botao, Area, Caixa, Escolha, Numero, Numeros, Titulo, cx, useAgora } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { aviso, mudar, useEstado, useMontado } from '../estado.js';
import { alternarTempo, br, corrigir, gabarito, hoje, novoErro, num, plural, relogio, restante, uid } from '../logica.js';

export const DESCONTOS = [['0', 'nada'], ['0.25', '0,25 acerto'], ['0.5', '0,5 acerto'], ['1', '1 acerto']];
const zerar = S => { S.sim.end = 0; S.sim.left = S.sim.l * 6e4; };

function Folha({ s }) {
  const g = s.done ? gabarito(s) : [];
  const marcar = (n, l) => mudar(S => { if (S.sim.r[n] === l) delete S.sim.r[n]; else S.sim.r[n] = l; });
  return <div className="columns-1 gap-8 rounded-2xl bg-papel p-4 text-tinta sm:columns-2 sm:p-6 xl:columns-3">{Array.from({ length: s.n }, (_, i) => {
    const n = i + 1, m = s.r[n], k = g[i], errou = k && k !== 'X' && m !== k;
    return <div key={n} role="group" aria-label={`Questão ${n}`} className="flex min-h-12 break-inside-avoid items-center border-b border-traco/60">
      <span className="w-9 font-semibold tabular-nums">{n}</span>
      {[...s.t].map(l => <button key={l} type="button" aria-pressed={m === l} aria-label={`Questão ${n}, ${l}`} onClick={() => marcar(n, l)} className="grid size-11 shrink-0 place-items-center"><span className={cx('grid size-8 place-items-center rounded-full border-2 text-sm font-semibold', m === l ? 'marcada border-caneta bg-caneta text-papel' : 'border-traco')}>{l}</span></button>)}
      {k && <span className={cx('ml-auto text-right text-sm leading-tight', errou && 'font-semibold text-[#a3211a]')}>{k === 'X' ? 'Anulada' : !m ? `Branco: ${k}` : errou ? `Errada: ${k}` : 'Certa'}</span>}
    </div>;
  })}</div>;
}
export default function Simulado() {
  const S = useEstado(), s = S.sim, montado = useMontado();
  useAgora(!!s.end, 500);
  const r = corrigir(s), falhas = r.erradas + r.brancas;
  const conferir = () => {
    const n = gabarito(s).length;
    if (!n) return aviso('Cole o gabarito antes de corrigir.');
    if (n !== s.n) return aviso(`O gabarito tem ${plural(n, 'resposta', 'respostas')} e o cartão tem ${s.n}. Ajuste um dos dois.`);
    mudar(N => { const x = N.sim; x.done = true; x.sent = false; x.logado = false; if (x.end) alternarTempo(x); });
  };
  const enviar = () => mudar(N => {
    gabarito(s).slice(0, s.n).forEach((k, i) => { const m = s.r[i + 1]; if (k !== 'X' && m !== k) N.err.push(novoErro({ q: `Simulado de ${br(hoje())}, questão ${i + 1}. Gabarito ${k}, ${m ? `você marcou ${m}` : 'em branco'}` })); });
    N.sim.sent = true;
  }, `${plural(falhas, 'questão enviada', 'questões enviadas')}. Voltam amanhã no caderno de erros.`);
  return <Pagina id="simulado" intro="Resolva a prova no papel ou em PDF e marque as respostas aqui. No fim, cole o gabarito e veja o resultado.">
    <Caixa>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Numero r="Questões" min={1} max={200} valor={s.n} mudar={v => mudar(N => { N.sim.n = v; N.sim.done = false; })} />
        <Escolha r="Tipo" value={s.t} opcoes={[['ABCDE', 'A até E'], ['ABCD', 'A até D'], ['CE', 'Certo ou errado']]} onChange={e => mudar(N => { N.sim.t = e.target.value; N.sim.r = {}; N.sim.done = false; })} />
        <Numero r="Tempo (min)" min={1} max={600} valor={s.l} mudar={v => mudar(N => { N.sim.l = v; zerar(N); })} />
        <Botao className="self-end" onClick={() => mudar(N => { Object.assign(N.sim, { r: {}, g: '', done: false }); zerar(N); }, 'Cartão limpo.')}>Limpar cartão</Botao>
      </div>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <Numeros itens={[[relogio(montado ? restante(s) : s.left, true), 'tempo restante'], [`${Object.keys(s.r).filter(i => +i <= s.n).length}/${s.n}`, 'marcadas']]} />
        <Botao tipo="cheio" onClick={() => mudar(N => alternarTempo(N.sim))}>{s.end ? 'Pausar tempo' : s.left < s.l * 6e4 ? 'Continuar tempo' : 'Iniciar tempo'}</Botao>
      </div>
    </Caixa>
    <Folha s={s} />
    <Caixa>
      <Titulo>Corrigir</Titulo>
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem]"><Area r="Gabarito em ordem (X para questão anulada)" autoCapitalize="characters" placeholder="ABCDE ABCDE..." value={s.g} onChange={e => mudar(N => { N.sim.g = e.target.value; N.sim.done = false; })} />
        <div className="grid content-start gap-3"><Escolha r="Cada erro desconta" value={String(s.p)} opcoes={DESCONTOS} onChange={e => mudar(N => { N.sim.p = +e.target.value; })} /><Botao tipo="cheio" onClick={conferir}>Corrigir</Botao></div></div>
      <div aria-live="polite">{s.done && <div className="mt-6 border-t border-line pt-6"><Numeros itens={[[`${num(r.nota, 1)}%`, 'nota'], [r.certas, 'acertos'], [r.erradas, 'erros'], [r.brancas, 'em branco'], r.anuladas && [r.anuladas, 'anuladas, fora da conta']]} />
        <div className="mt-5 flex flex-wrap gap-2">
          <Botao disabled={s.logado} onClick={() => mudar(N => { N.log.push({ id: uid(), d: hoje(), m: 'Simulado', min: Math.round((s.l * 6e4 - restante(s)) / 6e4), q: r.validas, a: r.certas }); N.sim.logado = true; }, 'Salvo no registro.')}>{s.logado ? 'Salvo no registro' : 'Salvar no registro'}</Botao>
          {falhas > 0 && <Botao tipo="cheio" disabled={s.sent} onClick={enviar}>{s.sent ? 'Enviado ao caderno' : `Enviar ${plural(falhas, 'questão', 'questões')} ao caderno de erros`}</Botao>}
        </div></div>}</div>
    </Caixa>
  </Pagina>;
}
