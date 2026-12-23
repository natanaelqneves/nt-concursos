import MOTIVOS from '../dados/motivos.json';
import { Abre, Botao, Caixa, Colunas, Escolha, Excluir, Texto, Titulo, Vazio } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { mudar, useEstado, useMontado } from '../estado.js';
import { br, errosHoje, hoje, novoErro, plural, somar } from '../logica.js';

const OPCOES = MOTIVOS.map(([k, n]) => [k, n]);
function Erro({ x, agora }) {
  const campo = k => e => mudar(S => { S.err.find(y => y.id === x.id)[k] = e.target.value; });
  // Dois acertos em dias diferentes tiram a questão da lista; errar recomeça a contagem.
  const responder = certo => mudar(S => {
    const y = S.err.find(e => e.id === x.id);
    y.ok = certo ? y.ok + 1 : 0; y.due = somar(hoje(), certo ? 7 : 1);
    return !certo ? 'Releia a regra. A questão volta amanhã.' : y.ok > 1 ? 'Questão dominada.' : `Bom. Refaça de novo em ${br(y.due)}.`;
  });
  return <li className="border-t border-line py-4 first:border-0">
    <p className="font-medium">{x.q}</p>
    <p className="text-sm text-soft">{[x.m, x.a].filter(Boolean).join(', ')}{(x.m || x.a) && '. '}{x.ok > 1 ? 'Dominada' : `${x.ok} de 2 acertos${agora ? '' : `, volta em ${br(x.due)}`}`}</p>
    {agora && <div className="mt-3 grid gap-3 sm:grid-cols-2"><Escolha r="Motivo" opcoes={OPCOES} value={x.o} onChange={campo('o')} /><Texto r="Assunto" value={x.a} maxLength={120} onChange={campo('a')} /></div>}
    <Abre r="Ver regra certa" className="mt-1"><Texto r="Regra, com suas palavras" value={x.r} maxLength={300} onChange={campo('r')} /></Abre>
    <div className="mt-2 flex flex-wrap gap-2">{agora && <><Botao tipo="cheio" onClick={() => responder(true)}>Acertei</Botao><Botao onClick={() => responder(false)}>Errei</Botao></>}<Excluir onClick={() => mudar(S => { S.err = S.err.filter(y => y.id !== x.id); }, 'Erro excluído.')} /></div>
  </li>;
}
const Lista = ({ itens, vazio, agora }) => itens.length ? <ul>{itens.map(x => <Erro key={x.id} x={x} agora={agora} />)}</ul> : <Vazio>{vazio}</Vazio>;
export default function Erros() {
  const S = useEstado(), montado = useMontado(), agora = montado ? errosHoje(S) : [], depois = montado ? S.err.filter(x => x.ok < 2 && x.due > hoje()) : [], prontas = S.err.filter(x => x.ok > 1);
  const comum = MOTIVOS.slice(1).map(k => [k, S.err.filter(x => x.o === k[0]).length]).sort((a, b) => b[1] - a[1])[0];
  const salvar = e => {
    e.preventDefault();
    const o = Object.fromEntries(new FormData(e.target));
    for (const k in o) o[k] = o[k].trim();
    mudar(N => { N.err.push(novoErro(o)); }, 'Erro salvo. A questão volta amanhã.');
    e.target.reset();
  };
  return <Pagina id="erros" intro="Guarde as questões que errou, entenda o motivo e refaça. A questão sai da lista depois de 2 acertos em dias diferentes.">
    <Colunas>
      <Caixa><Titulo>Anotar um erro</Titulo><form onSubmit={salvar} className="grid gap-3 sm:grid-cols-2"><Texto r="Questão (prova, número ou link)" name="q" required maxLength={200} className="sm:col-span-2" /><Texto r="Matéria" name="m" list="materias" maxLength={80} /><Texto r="Assunto" name="a" maxLength={120} /><Escolha r="Motivo" name="o" opcoes={OPCOES} className="sm:col-span-2" /><Texto r="Regra certa, com suas palavras" name="r" maxLength={300} className="sm:col-span-2" /><Botao type="submit" tipo="cheio" className="sm:col-span-2">Salvar erro</Botao></form>
        {comum[1] > 0 && <div className="mt-6 rounded-xl bg-tint p-4"><h2 className="font-bold">Motivo mais comum</h2><p className="mt-1"><strong>{comum[0][1]}</strong> ({plural(comum[1], 'questão', 'questões')}). {comum[0][2]}</p></div>}</Caixa>
      <Caixa><Titulo>Para refazer hoje{agora.length > 0 && ` (${agora.length})`}</Titulo><Lista agora itens={agora} vazio="Nenhuma questão para refazer hoje." /><Titulo className="mt-8">Próximas</Titulo><Lista itens={depois} vazio="Nenhuma questão agendada." /><Abre r={`Dominadas (${prontas.length})`} className="mt-4"><Lista itens={prontas} vazio="Elas aparecem aqui depois de 2 acertos." /></Abre></Caixa>
    </Colunas>
  </Pagina>;
}
