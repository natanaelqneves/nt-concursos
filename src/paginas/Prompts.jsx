import { useEffect, useRef, useState } from 'react';
import { Bookmark, Copy } from 'lucide-react';
import PROMPTS from '../dados/prompts.json';
import { Botao, Caixa, Opcoes, Titulo, Vazio, cx } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import SeuConcurso from '../pecas/SeuConcurso.jsx';
import { aviso, mudar, useEstado } from '../estado.js';
import { copiar, faltando, norm, partesPrompt, textoPrompt } from '../logica.js';
import { useAlvo } from '../rotas.jsx';

const ETAPAS = [['todos', 'Todos'], ['plano', 'Planejar'], ['entender', 'Entender'], ['memorizar', 'Memorizar'], ['questoes', 'Fazer questões'], ['redacao', 'Redação'], ['reta', 'Reta final'], ['salvos', 'Salvos']];
function Cartao({ p, S, destaque }) {
  const [aberto, setAberto] = useState(destaque), ref = useRef(null), salvo = S.fav.includes(p.id);
  useEffect(() => { if (destaque) { setAberto(true); ref.current.scrollIntoView({ block: 'center' }); } }, [destaque]);
  const copiarPrompt = async () => {
    const f = faltando(p.texto, S.d), ok = await copiar(textoPrompt(p.texto, S.d));
    if (!ok) setAberto(true);
    aviso(!ok ? 'Não consegui copiar. Segure o texto para selecionar.' : `Copiado. ${f.length ? `Falta preencher: ${f.join(', ')}.` : p.texto.includes('[[') ? 'Complete os trechos entre colchetes ao colar.' : 'Agora cole na sua IA.'}`);
  };
  return <li ref={ref}><Caixa as="article" className={cx('flex h-full flex-col', destaque && 'border-pen!')}>
    <h3 className="text-lg font-bold">{p.titulo}</h3><p className="mt-1 text-soft">{p.quando}</p>
    <button type="button" aria-expanded={aberto} onClick={() => setAberto(!aberto)} className="mt-4 mb-4 rounded-xl bg-bg p-4 text-left">
      <span className={cx('block whitespace-pre-wrap', !aberto && 'line-clamp-4')}>{partesPrompt(p.texto, S.d).map(([t, x], i) => t === 'texto' ? x : <span key={i} className={t === 'cheio' ? 'font-semibold text-pen' : 'text-mk'}>{x}</span>)}</span>
      <span className="mt-2 block text-sm font-semibold text-soft underline underline-offset-4">{aberto ? 'Recolher' : 'Ver completo'}</span>
    </button>
    <div className="mt-auto flex gap-2"><Botao tipo="cheio" className="flex-1" onClick={copiarPrompt}><Copy aria-hidden className="size-4" />Copiar prompt</Botao><Botao aria-pressed={salvo} onClick={() => mudar(N => { N.fav = salvo ? N.fav.filter(x => x !== p.id) : [...N.fav, p.id]; })}><Bookmark aria-hidden className={cx('size-4', salvo && 'fill-current')} />{salvo ? 'Salvo' : 'Salvar'}</Botao></div>
  </Caixa></li>;
}
export default function Prompts() {
  const S = useEstado(), [q, setQ] = useState(''), alvo = useAlvo();
  useEffect(() => { if (PROMPTS.some(p => p.id === alvo)) { setQ(''); mudar(N => { N.cat = 'todos'; }); } }, [alvo]);
  const n = norm(q.trim()), nome = ETAPAS.find(e => e[0] === S.cat)?.[1];
  // A busca procura em todas as etapas, não só na marcada.
  const lista = PROMPTS.filter(p => n ? norm(`${p.titulo} ${p.quando} ${p.texto}`).includes(n) : S.cat === 'todos' || (S.cat === 'salvos' ? S.fav.includes(p.id) : p.etapa === S.cat));
  return <Pagina id="prompts" intro="Copie e cole no ChatGPT, Gemini ou Claude. Os dados do seu concurso entram sozinhos.">
    <SeuConcurso />
    <div className="mt-4 grid gap-4"><input type="search" className="campo max-w-md" placeholder="Buscar prompt" aria-label="Buscar prompt" value={q} onChange={e => setQ(e.target.value)} /><Opcoes rotulo="Etapas" itens={ETAPAS} valor={n ? '' : S.cat} mudar={v => { setQ(''); mudar(N => { N.cat = v; }); }} /></div>
    <Titulo className="mt-4 mb-0" aria-live="polite">{n ? 'Resultados' : S.cat === 'todos' ? 'Todos os prompts' : nome} ({lista.length})</Titulo>
    {lista.length ? <ul className="grid gap-4 lg:grid-cols-2">{lista.map(p => <Cartao key={p.id} p={p} S={S} destaque={p.id === alvo} />)}</ul> : <Vazio>{n ? 'Nenhum prompt com essa busca. Tente uma palavra mais curta, como "lei" ou "erro".' : 'Você ainda não salvou nenhum prompt. Toque em Salvar nos que mais usa e eles aparecem aqui.'}</Vazio>}
  </Pagina>;
}
