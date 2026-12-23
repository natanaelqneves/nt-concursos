import RESUMOS from '../dados/apostilas.json';
import { Download } from 'lucide-react';
import { Caixa, estiloBotao } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { arquivo } from '../config.js';
import { APOSTILAS } from '../ferramentas.js';

export default function Apostilas() {
  return <Pagina id="apostilas" intro="Material de base, grátis, escrito com ajuda de IA para o NT Concursos. Encontrou um erro? Confira na fonte antes de decorar.">
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{APOSTILAS.map((a, i) => <li key={a.n}><Caixa as="article" className="flex h-full flex-col"><img src={arquivo(a.capa)} alt={`Capa da apostila de ${a.n}`} width="400" height="566" loading="lazy" className="mx-auto h-auto w-48 rounded-lg" /><h2 className="mt-5 text-xl font-bold">{a.n}</h2><p className="mt-1 mb-4 text-soft">{RESUMOS[i]} 22 páginas e 40 questões com gabarito comentado.</p><a className={`${estiloBotao.cheio} mt-auto`} href={arquivo(a.url)} target="_blank" rel="noopener"><Download aria-hidden className="size-4" />Baixar PDF grátis</a></Caixa></li>)}</ul>
  </Pagina>;
}
