import { Caixa, Texto, Titulo } from './base.jsx';
import { mudar, useEstado, useMontado } from '../estado.js';
import { contagem } from '../logica.js';

const CAMPOS = [['cargo', 'Cargo ou concurso', 'Técnico do INSS'], ['banca', 'Banca', 'Cebraspe'], ['materia', 'Matéria', 'Português'], ['assunto', 'Assunto', 'Crase'], ['horas', 'Horas por dia', '2'], ['prova', 'Data da prova', '']];
const BANCAS = ['Cebraspe', 'FGV', 'FCC', 'Vunesp', 'Cesgranrio', 'IBFC', 'Instituto AOCP', 'Idecan', 'Quadrix'];
export default function SeuConcurso() {
  const S = useEstado(), montado = useMontado();
  return <Caixa><Titulo className="mb-1">Seu concurso</Titulo><p className="mb-4 text-soft">{(montado && contagem(S.d.prova)) || 'Preencha uma vez. Os prompts já saem com estes dados.'}</p>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{CAMPOS.map(([k, r, ex]) => <Texto key={k} r={r} placeholder={ex} type={k === 'prova' ? 'date' : 'text'} inputMode={k === 'horas' ? 'decimal' : undefined} list={k === 'banca' ? 'bancas' : k === 'materia' ? 'materias' : undefined} value={S.d[k] || ''} onChange={e => mudar(N => { N.d[k] = e.target.value; })} />)}</div>
    <datalist id="bancas">{BANCAS.map(b => <option key={b} value={b} />)}</datalist></Caixa>;
}
