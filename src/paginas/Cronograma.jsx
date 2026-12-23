import { Botao, Caixa, Colunas, Escolha, Excluir, Marcar, Numero, Texto, Titulo, cx } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { aviso, mudar, useEstado } from '../estado.js';
import { DIAS, copiar, excluirMateria, incluirMateria, semana } from '../logica.js';

const NIVEIS = [['1', 'baixo'], ['2', 'médio'], ['3', 'alto']];
export default function Cronograma() {
  const S = useEstado(), w = semana(S);
  const materia = (id, k) => e => mudar(N => { N.ed.find(m => m.id === id)[k] = +e.target.value; });
  const incluir = e => { e.preventDefault(); const n = new FormData(e.target).get('n'); mudar(N => { incluirMateria(N, n, ''); }); e.target.reset(); };
  return <Pagina id="cronograma" intro="Informe suas horas em cada dia. As matérias com mais peso no edital e mais dificuldade para você aparecem mais vezes na semana.">
    <Caixa>
      {!S.ed.length && <p className="mb-4 text-soft">Exemplo com 4 matérias. Adicione as suas abaixo para substituir.</p>}
      <div className="grid gap-x-3 gap-y-5 sm:grid-cols-4 xl:grid-cols-7">{w.map((b, i) => <section key={DIAS[i]}><h3 className="mb-2 font-semibold">{DIAS[i]}</h3>{b.length ? <ol className="grid gap-1.5">{b.map((n, j) => <li key={j} className={cx('rounded-lg px-3 py-2 text-sm font-medium', n ? 'bg-tint text-pen' : 'border border-dashed border-line text-soft')}>{n || 'Revisão'}</li>)}</ol> : <p className="py-2 text-sm text-soft">Descanso</p>}</section>)}</div>
      <Botao className="mt-5" onClick={async () => aviso(await copiar(w.map((b, i) => `${DIAS[i]}: ${b.map(n => n || 'Revisão').join(', ') || 'Descanso'}`).join('\n')) ? 'Cronograma copiado.' : 'Não consegui copiar.')}>Copiar cronograma</Botao>
    </Caixa>
    <Colunas>
      <Caixa><Titulo>Horas por dia</Titulo><div className="grid grid-cols-4 gap-3">{S.cr.h.map((h, i) => <Numero key={DIAS[i]} r={DIAS[i]} valor={h} max={16} inteiro={false} mudar={v => mudar(N => { N.cr.h[i] = v; })} />)}</div>
        <Escolha r="Duração de cada bloco" className="mt-4 max-w-52" value={String(S.cr.b)} opcoes={['25', '50', '60', '90'].map(x => [x, `${x} min`])} onChange={e => mudar(N => { N.cr.b = +e.target.value; })} />
        <Marcar className="mt-2" checked={S.cr.rev} onChange={e => mudar(N => { N.cr.rev = e.target.checked; })}>Começar o dia com um bloco de revisão</Marcar></Caixa>
      <Caixa><Titulo>Matérias</Titulo><form onSubmit={incluir} className="flex items-end gap-2"><Texto r="Nova matéria" name="n" required maxLength={80} className="flex-1" /><Botao type="submit" tipo="cheio">Adicionar</Botao></form>
        <ul className="mt-4">{S.ed.map(m => <li key={m.id} className="border-t border-line py-3"><p className="font-medium">{m.n}</p><div className="mt-2 flex flex-wrap items-end gap-3"><Escolha r="Peso no edital" className="w-32" opcoes={NIVEIS} value={String(m.p)} onChange={materia(m.id, 'p')} /><Escolha r="Dificuldade" className="w-32" opcoes={NIVEIS} value={String(m.d)} onChange={materia(m.id, 'd')} /><Excluir onClick={() => mudar(N => excluirMateria(N, m.id), 'Matéria excluída.')} /></div></li>)}</ul></Caixa>
    </Colunas>
  </Pagina>;
}
