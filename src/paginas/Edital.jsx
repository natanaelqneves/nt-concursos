import { useState } from 'react';
import { Abre, Area, Barra, Botao, Caixa, Colunas, Excluir, Texto, Titulo, Vazio, cx } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { mudar, useEstado } from '../estado.js';
import { excluirMateria, incluirMateria, marcarTopico, pct } from '../logica.js';

function Materia({ m, aberta, abrir }) {
  return <Abre open={aberta} onToggle={e => abrir(m.id, e.currentTarget.open)} className="border-t border-line py-2 first:border-0" r={<><span className="flex-1">{m.n}</span><span className="text-sm font-normal text-soft">{m.t.length ? `${pct([m])}%` : 'sem assuntos'}</span></>}>
    <Barra v={pct([m])} rotulo={`Progresso em ${m.n}`} />
    <ul className="mt-2">{m.t.map(t => <li key={t.id} className="flex items-center gap-2 py-1"><span className="flex-1">{t.n}</span>{[['T', 'Teoria'], ['Q', 'Questões'], ['R', 'Revisão']].map(([k, l]) => <button key={k} type="button" aria-pressed={!!t[k]} aria-label={`${l}: ${t.n}`} onClick={() => mudar(S => marcarTopico(S, m.id, t.id, k))} className="grid size-11 place-items-center"><span className={cx('grid size-8 place-items-center rounded-full border-2 text-sm font-semibold', t[k] ? 'marcada border-btn bg-btn text-onbtn' : 'border-line text-soft')}>{k}</span></button>)}</li>)}</ul>
    <Excluir onClick={() => mudar(S => excluirMateria(S, m.id), 'Matéria excluída.')}>Excluir matéria</Excluir>
  </Abre>;
}
export default function Edital() {
  const S = useEstado(), [abertas, setAbertas] = useState([]);
  const abrir = (id, sim) => setAbertas(a => sim ? [...new Set([...a, id])] : a.filter(x => x !== id));
  const incluir = (...itens) => mudar(N => { itens.forEach(([n, t]) => { const id = incluirMateria(N, n, t); if (id) abrir(id, true); }); });
  const enviar = e => { e.preventDefault(); const f = new FormData(e.target); incluir([f.get('n'), f.get('t')]); e.target.reset(); };
  return <Pagina id="edital" intro="Cadastre as matérias e cole os assuntos. Marque T quando terminar a teoria, Q quando fizer questões e R quando revisar. Ao marcar T, o assunto entra sozinho nas suas revisões.">
    <Colunas>
      <Caixa><Titulo>Adicionar matéria</Titulo><form onSubmit={enviar} className="grid gap-3"><Texto r="Matéria" name="n" required maxLength={80} placeholder="Direito Constitucional" /><Area r="Assuntos do edital, um por linha ou separados por ponto e vírgula" name="t" placeholder="Direitos fundamentais; Organização do Estado; Poder Legislativo" />
        <div className="flex flex-wrap gap-2"><Botao type="submit" tipo="cheio">Adicionar</Botao>{!S.ed.length && <Botao onClick={() => incluir(['Português', 'Crase; Concordância; Interpretação de texto'], ['Direito Constitucional', 'Direitos fundamentais; Organização do Estado'])}>Ver com exemplo</Botao>}</div></form></Caixa>
      <Caixa><Titulo>Seu edital{S.ed.length > 0 && `: ${pct(S.ed)}%`}</Titulo>{S.ed.length ? S.ed.map(m => <Materia key={m.id} m={m} aberta={abertas.includes(m.id)} abrir={abrir} />) : <Vazio>Nenhuma matéria ainda. Adicione a primeira ou veja como fica com um exemplo.</Vazio>}</Caixa>
    </Colunas>
  </Pagina>;
}
