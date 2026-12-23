import { useState } from 'react';
import { Botao, Caixa, Colunagem, Colunas, Excluir, Item, Numeros, Texto, Titulo, Vazio } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { mudar, useEstado, useMontado } from '../estado.js';
import { DIAS, br, data, hoje, plural, somar, tempo, uid } from '../logica.js';

function Semana({ log }) {
  const dias = Array.from({ length: 7 }, (_, i) => somar(hoje(), i - 6)), L = log.filter(x => x.d >= dias[0] && x.d <= dias[6]);
  const soma = k => L.reduce((a, x) => a + x[k], 0), t = dias.map(d => L.filter(x => x.d === d).reduce((a, x) => a + x.min, 0)), q = soma('q');
  return <><Numeros itens={[[tempo(soma('min')), 'de estudo'], [q, 'questões'], q > 0 && [`${Math.round(soma('a') / q * 100)}%`, 'de acerto']]} /><div className="mt-6"><Colunagem max={Math.max(60, ...t)} itens={dias.map((d, i) => [DIAS[(data(d).getDay() + 6) % 7], t[i], t[i] ? tempo(t[i]) : ''])} /></div></>;
}
export default function Registro() {
  const S = useEstado(), montado = useMontado(), [erro, setErro] = useState('');
  const salvar = e => {
    e.preventDefault();
    const f = new FormData(e.target), n = k => Math.max(0, Math.round(+f.get(k) || 0)), q = n('q'), a = n('a'), min = n('min');
    const msg = a > q ? 'Os acertos não podem passar do total de questões.' : !min && !q ? 'Preencha os minutos ou as questões.' : '';
    setErro(msg);
    if (msg) return;
    mudar(N => { N.log.push({ id: uid(), d: f.get('d'), m: f.get('m').trim() || 'Sem matéria', min, q, a }); });
    e.target.reset();
  };
  const ultimos = montado ? [...S.log].sort((a, b) => a.d < b.d ? 1 : -1).slice(0, 30) : [], numero = { type: 'number', inputMode: 'numeric', min: 0 };
  return <Pagina id="registro" intro="Anote horas e questões do dia. Cada foco completo do pomodoro entra aqui sozinho.">
    <Colunas>
      <Caixa><Titulo>Adicionar estudo</Titulo><form onSubmit={salvar} className="grid grid-cols-6 gap-3"><Texto r="Data" name="d" type="date" required className="col-span-3" key={montado} defaultValue={montado ? hoje() : ''} /><Texto r="Matéria" name="m" list="materias" maxLength={80} className="col-span-3" /><Texto r="Minutos" name="min" {...numero} max={1440} className="col-span-2" /><Texto r="Questões" name="q" {...numero} max={2000} className="col-span-2" /><Texto r="Acertos" name="a" {...numero} max={2000} className="col-span-2" /><Botao type="submit" tipo="cheio" className="col-span-6">Salvar</Botao></form><p role="alert" className="mt-2 text-bad">{erro}</p></Caixa>
      <Caixa><Titulo>Últimos 7 dias</Titulo>{montado && <Semana log={S.log} />}</Caixa>
    </Colunas>
    <Caixa><Titulo>Histórico</Titulo>{ultimos.length ? <ul>{ultimos.map(x => <Item key={x.id} titulo={x.m} sub={[br(x.d), x.min && tempo(x.min), x.q && `${x.a} de ${plural(x.q, 'questão', 'questões')}`].filter(Boolean).join(', ')}><Excluir onClick={() => mudar(N => { N.log = N.log.filter(y => y.id !== x.id); }, 'Registro excluído.')} /></Item>)}</ul> : <Vazio>Nenhum estudo registrado ainda.</Vazio>}</Caixa>
  </Pagina>;
}
