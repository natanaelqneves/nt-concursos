import { useState } from 'react';
import DADOS from '../dados/perfis.json';
import { Botao, Caixa, Titulo } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { AvisoAfiliado, Kits, temKit } from '../pecas/Kits.jsx';
import { CartoesPerfil, Recomendacao } from '../pecas/Perfis.jsx';
import { mudar, useEstado } from '../estado.js';

const IDS = Object.keys(DADOS.perfis);
function Teste() {
  const [r, setR] = useState([]), feitas = r.filter(Boolean).length;
  const concluir = () => {
    const votos = IDS.map(k => [k, r.filter(x => x === k).length]).filter(x => x[1]), max = Math.max(...votos.map(x => x[1]));
    mudar(S => { S.pf = votos.filter(x => x[1] === max).map(x => x[0]).slice(0, 2); }, 'Perfil marcado. Veja as recomendações.');
    document.getElementById('recomendacoes')?.scrollIntoView();
  };
  return <Caixa><Titulo>Não sabe qual é o seu? Responda 3 perguntas</Titulo>
    <div className="grid gap-6 lg:grid-cols-3">{DADOS.perguntas.map(([q, ops], i) => <fieldset key={q}><legend className="mb-2 font-semibold">{i + 1}. {q}</legend>{ops.map((t, j) => <label key={t} className="flex min-h-11 items-center gap-3"><input type="radio" name={`q${i}`} className="size-5 shrink-0" checked={r[i] === IDS[j]} onChange={() => setR(a => { const b = [...a]; b[i] = IDS[j]; return b; })} />{t}</label>)}</fieldset>)}</div>
    <Botao tipo="cheio" className="mt-5" disabled={feitas < 3} onClick={concluir}>Ver meu perfil</Botao></Caixa>;
}
export default function Perfil() {
  const S = useEstado();
  return <Pagina id="perfil" intro="Escolha como você prefere estudar. Pode marcar mais de um. O perfil mostra por onde começar, e em todos eles o que fixa é testar a memória.">
    <CartoesPerfil valor={S.pf} mudar={k => mudar(N => { N.pf = N.pf.includes(k) ? N.pf.filter(x => x !== k) : [...N.pf, k]; })} />
    <div id="recomendacoes" className="grid scroll-mt-20 gap-4">{S.pf.map(k => <Recomendacao key={k} id={k} />)}</div>
    {temKit(S.pf) && <section className="grid gap-3"><h2 className="text-xl font-bold">Kits para o seu perfil</h2><AvisoAfiliado /><Kits ids={S.pf} /></section>}
    <Teste />
  </Pagina>;
}
