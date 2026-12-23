import { Barra, Caixa, Colunagem, Colunas, Titulo, Vazio } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { useEstado, useMontado } from '../estado.js';
import { data, desempenho, plural } from '../logica.js';
import { Elo } from '../rotas.jsx';

export default function Painel() {
  const S = useEstado(), montado = useMontado(), { materias, fraca, semanas } = montado ? desempenho(S) : { materias: [], semanas: [] };
  return <Pagina id="painel" intro="Usa o que você anota no Registro para mostrar a evolução e a matéria que mais precisa de atenção.">
    <Caixa>{fraca ? <><p className="text-6xl font-bold tabular-nums">{Math.round(fraca.p)}%</p><p className="mt-2 text-lg">de acertos em <strong>{fraca.n}</strong>, sua matéria com menor percentual. Reforce no próximo cronograma.</p></> : <Vazio>Anote pelo menos 20 questões de uma matéria no <Elo para="registro" className="text-pen underline underline-offset-4">Registro</Elo> para ver a que precisa de mais atenção.</Vazio>}</Caixa>
    <Colunas>
      <Caixa><Titulo>Acertos por semana</Titulo>{materias.length ? <Colunagem itens={semanas.map(s => [data(s.d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), s.p, s.q ? `${s.p}%` : ''])} /> : <Vazio>O gráfico aparece com as primeiras questões.</Vazio>}</Caixa>
      <Caixa><Titulo>Acertos por matéria</Titulo>{materias.length ? <ul className="grid gap-4">{materias.map(m => <li key={m.n}><p className="flex justify-between gap-3 font-medium"><span>{m.n}</span><span className="tabular-nums">{Math.round(m.p)}%</span></p><Barra v={m.p} rotulo={`Acertos em ${m.n}`} /><p className="mt-1 text-sm text-soft">{m.a} de {plural(m.q, 'questão', 'questões')}{m.q < 20 && ', ainda são poucas'}</p></li>)}</ul> : <Vazio>Nenhuma questão registrada ainda.</Vazio>}</Caixa>
    </Colunas>
  </Pagina>;
}
