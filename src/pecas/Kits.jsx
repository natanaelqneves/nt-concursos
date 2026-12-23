// Kits de afiliado, um por perfil. Para ativar, preencher url e loja em dados/kits.json; sem link, o kit não aparece no domínio.
import { ArrowRight } from 'lucide-react';
import KITS from '../dados/kits.json';
import { TESTE } from '../config.js';
import { Caixa, estiloBotao } from './base.jsx';

const visiveis = ids => ids.filter(id => KITS[id].url || TESTE);
export const temKit = ids => visiveis(ids).length > 0;
export const AvisoAfiliado = () => <p className="text-sm text-soft"><strong className="text-ink">Publicidade.</strong> Links de afiliado: o site pode receber comissão pela compra, sem custo extra para você.</p>;
export function Kits({ ids = Object.keys(KITS) }) {
  return <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visiveis(ids).map(id => { const k = KITS[id]; return <li key={id}><Caixa as="article" className="flex h-full flex-col"><h3 className="text-lg font-bold">{k.nome}</h3><ul className="mt-2 mb-4 list-disc pl-5 text-soft">{k.itens.map(x => <li key={x}>{x}</li>)}</ul>
    {k.url ? <a className={`${estiloBotao.cheio} mt-auto`} href={k.url} target="_blank" rel="sponsored noopener">Ver kit em {k.loja}<ArrowRight aria-hidden className="size-4" /></a> : <p className="mt-auto rounded-lg border border-dashed border-line px-3 py-2 text-sm text-soft">Falta o link deste kit</p>}</Caixa></li>; })}</ul>;
}
