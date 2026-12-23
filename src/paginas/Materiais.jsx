import { Book, GraduationCap, Headphones, Highlighter, LampDesk, Laptop, Notebook, PenTool, Printer, Smartphone, Tablet, Timer } from 'lucide-react';
import MATERIAIS from '../dados/materiais.json';
import { Caixa, estiloBotao } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { AvisoAfiliado, Kits, temKit } from '../pecas/Kits.jsx';
import { TESTE } from '../config.js';

// Na mesma ordem de dados/materiais.json. Para ativar um afiliado, acrescente url e loja no item.
const ICONES = [Laptop, Smartphone, Tablet, PenTool, Notebook, GraduationCap, Timer, Book, Highlighter, LampDesk, Headphones, Printer];
const PERFIS = ['audio', 'video', 'pdf', 'livro', 'tec', 'escritor'];
export default function Materiais() {
  const tem = MATERIAIS.some(x => x.url), kits = temKit(PERFIS);
  return <Pagina id="materiais" intro="O que observar antes de comprar cada item de estudo.">
    {(tem || TESTE || kits) && <AvisoAfiliado />}
    {kits && <><h2 className="text-2xl font-bold">Kits por perfil de concurseiro</h2><Kits /><h2 className="mt-6 text-2xl font-bold">Como escolher cada item</h2></>}
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{MATERIAIS.map((x, i) => { const I = ICONES[i]; return <li key={x.n}><Caixa as="article" className="flex h-full flex-col"><I aria-hidden className="size-8 text-pen" strokeWidth={1.5} /><h3 className="mt-3 text-lg font-bold">{x.n}</h3><p className="mt-1 text-soft">{x.d}</p>
      {x.url ? <a className={`${estiloBotao.borda} mt-4 self-start`} href={x.url} target="_blank" rel="sponsored noopener">Ver em {x.loja} (afiliado)</a> : x.n === 'Notebook' ? <p className="mt-3 text-sm">Veja os notebooks no fim desta página.</p> : TESTE && <p className="mt-3 rounded-lg border border-dashed border-line px-3 py-2 text-sm text-soft">Espaço para link de afiliado</p>}</Caixa></li>; })}</ul>
  </Pagina>;
}
