import { useState } from 'react';
import * as m from 'motion/react-m';
import { Abre, Area, Botao, Caixa, Colunas, Excluir, Item, Titulo } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { aviso, mudar, useEstado, useMontado } from '../estado.js';
import { br, cartoesHoje, copiar, lerCartoes, plural, responderCartao } from '../logica.js';
import { Elo } from '../rotas.jsx';

export default function Flashcards() {
  const S = useEstado(), montado = useMontado(), [virado, setVirado] = useState(''), [texto, setTexto] = useState('');
  const fila = montado ? cartoesHoje(S) : [], c = fila[0], aberto = c && virado === c.id;
  const responder = certo => { setVirado(''); mudar(N => responderCartao(N, c.id, certo)); };
  const adicionar = e => {
    e.preventDefault();
    const { ok, ruins } = lerCartoes(texto);
    if (ok.length) mudar(N => { N.fc.push(...ok); });
    setTexto(ruins.join('\n'));
    aviso(`${plural(ok.length, 'cartão adicionado', 'cartões adicionados')}.${ruins.length ? ` ${plural(ruins.length, 'linha ficou', 'linhas ficaram')} sem ponto e vírgula.` : ''}`);
  };
  const vazio = montado && S.fc.length ? `Tudo em dia. Próximos cartões em ${br(S.fc.map(x => x.due).sort()[0])}.` : 'Adicione seu primeiro cartão para começar.';
  return <Pagina id="flashcards" intro={<>Os que você acerta demoram mais para voltar. Os que você erra voltam na mesma hora. Para criar vários, use o prompt <Elo para="prompts" prompt="flash" className="text-pen underline underline-offset-4">Criar flashcards</Elo> e cole a resposta aqui.</>}>
    <Colunas>
      <Caixa><Titulo>Estudar{fila.length > 0 && ` (${fila.length})`}</Titulo>
        <m.div key={(c?.id || 'vazio') + !!aberto} initial={montado && c ? { rotateY: aberto ? -70 : 0, opacity: 0 } : false} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: .25 }} style={{ transformPerspective: 900 }} aria-live="polite" className="grid min-h-60 place-content-center gap-4 rounded-2xl bg-papel p-6 text-center text-xl font-semibold text-tinta">
          <p>{c ? c.q : vazio}</p>{aberto && <p className="border-t-2 border-dashed border-traco pt-4 text-caneta">{c.a}</p>}
        </m.div>
        {c && <div className="mt-4 grid grid-cols-2 gap-2">{aberto ? <><Botao onClick={() => responder(false)}>Errei</Botao><Botao tipo="cheio" onClick={() => responder(true)}>Acertei</Botao></> : <Botao tipo="cheio" className="col-span-2" onClick={() => setVirado(c.id)}>Mostrar resposta</Botao>}</div>}
      </Caixa>
      <Caixa><Titulo>Adicionar cartões</Titulo>
        <form onSubmit={adicionar} className="grid gap-3"><Area r="Um por linha, no formato pergunta;resposta" required value={texto} onChange={e => setTexto(e.target.value)} placeholder="Qual é o prazo de validade do concurso público?;Até 2 anos, prorrogável uma vez por igual período" />
          <div className="flex flex-wrap gap-2"><Botao type="submit" tipo="cheio">Adicionar</Botao><Botao onClick={async () => aviso(!S.fc.length ? 'Você ainda não tem cartões.' : await copiar(S.fc.map(x => `${x.q};${x.a}`).join('\n')) ? 'Cartões copiados.' : 'Não consegui copiar.')}>Copiar todos</Botao></div></form>
        <Abre r={`Meus cartões (${S.fc.length})`} className="mt-4"><ul>{S.fc.map(x => <Item key={x.id} titulo={x.q} sub={x.a}><Excluir onClick={() => mudar(N => { N.fc = N.fc.filter(y => y.id !== x.id); }, 'Cartão excluído.')} /></Item>)}</ul></Abre>
      </Caixa>
    </Colunas>
  </Pagina>;
}
