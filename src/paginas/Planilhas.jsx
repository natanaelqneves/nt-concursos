import { Download } from 'lucide-react';
import PLANILHAS from '../dados/planilhas.json';
import { Abre, Caixa, estiloBotao } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { TESTE, arquivo } from '../config.js';

const Lista = ({ t, itens, as: E = 'ul' }) => <div className="mt-3"><h3 className="mb-1 font-semibold">{t}</h3><E className={`grid gap-1.5 pl-5 ${E === 'ol' ? 'list-decimal' : 'list-disc'}`}>{itens.map(x => <li key={x}>{x}</li>)}</E></div>;
export default function Planilhas() {
  return <Pagina id="planilhas" intro="Planilhas de Excel grátis para baixar e usar no computador ou no celular.">
    {!TESTE && <a className={`${estiloBotao.cheio} justify-self-start`} href={arquivo('planilhas/nt-kit-planilhas-de-estudo.zip')}><Download aria-hidden className="size-4" />Baixar as {PLANILHAS.length} planilhas juntas</a>}
    <ul className="grid items-start gap-4 lg:grid-cols-2">{PLANILHAS.map(p => <li key={p.f}><Caixa as="article"><h2 className="text-xl font-bold">{p.n}</h2><p className="mt-1 text-soft">{p.q}</p>
      <Abre r="Como usar e aplicar" className="my-2"><Lista t="Como usar" itens={p.u} as="ol" /><Lista t="Como aplicar nos estudos" itens={p.e} /><Lista t="Cuidados" itens={p.c} /></Abre>
      <a className={estiloBotao.cheio} href={arquivo(`planilhas/${p.f}`)} target="_blank" rel="noopener"><Download aria-hidden className="size-4" />Baixar planilha</a></Caixa></li>)}</ul>
  </Pagina>;
}
