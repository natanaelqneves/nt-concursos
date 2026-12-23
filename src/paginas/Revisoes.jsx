import { useState } from 'react';
import { Botao, Caixa, Colunas, Excluir, Item, Texto, Titulo, Vazio, cx, estiloBotao } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { mudar, useEstado, useMontado } from '../estado.js';
import { br, distancia, errosHoje, hoje, plural, revHoje, revisar, somar, uid } from '../logica.js';
import { Elo } from '../rotas.jsx';

function Revisao({ x }) {
  const g = distancia(x.due, hoje());
  const quando = g > 0 ? `, atrasada ${plural(g, 'dia', 'dias')}` : g < 0 ? `, ${br(x.due)}` : '';
  return <Item titulo={x.n} sub={<span className={cx(g > 0 && 'text-bad')}>{x.m && `${x.m}, `}{x.k + 1}ª revisão{quando}</span>}>
    {g >= 0 && <Botao tipo="cheio" onClick={() => mudar(S => revisar(S, x.id))}>Revisei</Botao>}
    <Excluir onClick={() => mudar(S => { S.rv = S.rv.filter(r => r.id !== x.id); }, 'Revisão excluída.')} />
  </Item>;
}
function Intervalos({ ri }) {
  const [v, setV] = useState(null);
  const salvar = () => {
    const a = [...new Set((v?.match(/\d+/g) || []).map(Number).filter(n => n > 0 && n < 1000))].sort((x, y) => x - y);
    if (a.length) mudar(S => { S.ri = a; });
    setV(null);
  };
  return <Texto r="Intervalos em dias, separados por vírgula" className="mt-5" value={v ?? ri.join(', ')} onChange={e => setV(e.target.value)} onBlur={salvar} />;
}
export default function Revisoes() {
  const S = useEstado(), montado = useMontado();
  const agora = montado ? revHoje(S).sort((a, b) => a.due < b.due ? -1 : 1) : [], depois = montado ? S.rv.filter(x => x.due > hoje()).sort((a, b) => a.due < b.due ? -1 : 1) : [], erros = montado ? errosHoje(S).length : 0;
  const agendar = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    mudar(N => { N.rv.push({ id: uid(), n: f.get('n').trim(), m: f.get('m').trim(), k: 0, due: somar(f.get('d'), N.ri[0]) }); });
    e.target.reset();
  };
  return <Pagina id="revisoes" intro="Anote o que estudou e volte aqui todo dia. O site avisa o que revisar, por padrão 1, 7 e 30 dias depois do estudo.">
    <Colunas>
      <Caixa className="lg:order-2"><Titulo>Para hoje{agora.length > 0 && ` (${agora.length})`}</Titulo>
        {agora.length || erros ? <ul>{agora.map(x => <Revisao key={x.id} x={x} />)}{erros > 0 && <Item titulo="Questões para refazer" sub={`${plural(erros, 'questão', 'questões')} do caderno de erros`}><Elo para="erros" className={estiloBotao.borda}>Abrir</Elo></Item>}</ul> : <Vazio>Nada para revisar hoje.</Vazio>}
        <Titulo className="mt-8">Próximas</Titulo>{depois.length ? <ul>{depois.map(x => <Revisao key={x.id} x={x} />)}</ul> : <Vazio>Nenhuma revisão agendada.</Vazio>}
      </Caixa>
      <Caixa><Titulo>Estudei um assunto</Titulo>
        <form onSubmit={agendar} className="grid gap-3 sm:grid-cols-2"><Texto r="Assunto" name="n" required maxLength={120} placeholder="Crase" className="sm:col-span-2" /><Texto r="Matéria" name="m" list="materias" maxLength={80} /><Texto r="Estudado em" name="d" type="date" required key={montado} defaultValue={montado ? hoje() : ''} /><Botao type="submit" tipo="cheio" className="sm:col-span-2">Agendar revisões</Botao></form>
        <Intervalos ri={S.ri} />
      </Caixa>
    </Colunas>
  </Pagina>;
}
