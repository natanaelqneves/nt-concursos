// Navegação. No domínio cada página tem endereço próprio; no link de teste a página vai depois do #.
import { Suspense, use, useEffect, useSyncExternalStore } from 'react';
import { Link, useLocation } from 'react-router';
import { TESTE } from './config.js';
import { ARTIGOS, PAGINAS, pagina } from './ferramentas.js';

const textos = () => import('./paginas/Textos.jsx');
const CARGAS = {
  inicio: () => import('./paginas/Inicio.jsx'), estudar: () => import('./paginas/Estudar.jsx'), conta: () => import('./paginas/Conta.jsx'),
  simulado: () => import('./paginas/Simulado.jsx'), revisoes: () => import('./paginas/Revisoes.jsx'), flashcards: () => import('./paginas/Flashcards.jsx'),
  erros: () => import('./paginas/Erros.jsx'), mistura: () => import('./paginas/Mistura.jsx'), redacao: () => import('./paginas/Redacao.jsx'),
  prompts: () => import('./paginas/Prompts.jsx'), perfil: () => import('./paginas/Perfil.jsx'), edital: () => import('./paginas/Edital.jsx'),
  cronograma: () => import('./paginas/Cronograma.jsx'), pomodoro: () => import('./paginas/Pomodoro.jsx'), som: () => import('./paginas/Som.jsx'),
  painel: () => import('./paginas/Painel.jsx'), registro: () => import('./paginas/Registro.jsx'), nota: () => import('./paginas/Nota.jsx'),
  apostilas: () => import('./paginas/Apostilas.jsx'), planilhas: () => import('./paginas/Planilhas.jsx'), materiais: () => import('./paginas/Materiais.jsx'),
  artigos: () => import('./paginas/Artigos.jsx'), sobre: textos, contato: textos, privacidade: textos, 404: textos,
};
// O texto de cada artigo é baixado só quando ele é aberto.
const TEXTOS = import.meta.glob('./artigos/*.md', { query: '?raw', import: 'default' });
for (const id in ARTIGOS) CARGAS[id] = async () => {
  const [{ default: Artigo }, texto] = await Promise.all([import('./paginas/Artigo.jsx'), TEXTOS[`./artigos/${id}.md`]()]);
  return { default: () => <Artigo id={id} texto={texto} /> };
};
const prontas = {}, pedidos = {};
// Baixa o código de uma página. Se falhar, a próxima tentativa pede de novo.
export const carregar = id => pedidos[id] ??= CARGAS[id]().then(m => { prontas[id] = m[id === '404' ? 'NaoEncontrada' : id] || m.default; return prontas[id]; }, e => { delete pedidos[id]; throw e; });

function Esqueleto() {
  return <div className="miolo py-10" role="status" aria-label="Carregando"><div className="h-9 w-2/3 max-w-md animate-pulse rounded-lg bg-tint" /><div className="mt-6 h-40 animate-pulse rounded-2xl bg-sheet" /><div className="mt-4 h-40 animate-pulse rounded-2xl bg-sheet" /></div>;
}
function Carregada({ id }) {
  const C = prontas[id] ?? use(carregar(id));
  return <C />;
}
export const Tela = ({ id }) => <Suspense fallback={<Esqueleto />}><Carregada id={id} /></Suspense>;

const lerHash = () => location.hash.slice(1) || 'inicio';
const assinarHash = f => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };
const usePorHash = () => { const id = useSyncExternalStore(assinarHash, lerHash, () => 'inicio'); return pagina(id) ? id : '404'; };
const usePorEndereco = () => { const p = useLocation().pathname, id = p.split('/').filter(Boolean).pop() || 'inicio'; return pagina(id) && caminho(id) === p.replace(/\/?$/, '/') ? id : '404'; };
export const usePagina = TESTE ? usePorHash : usePorEndereco;

export const caminho = id => TESTE ? `#${id}` : id === 'inicio' ? '/' : ARTIGOS[id] ? `/artigos/${id}/` : `/${id}/`;

// Prompt a destacar na página de prompts: vem de um link do site ou do endereço (/prompts/#id).
let alvo = typeof window === 'undefined' || TESTE ? '' : location.hash.slice(1);
const ouvintesAlvo = new Set();
const mirar = id => { if (id !== alvo) { alvo = id; ouvintesAlvo.forEach(f => f()); } };
if (typeof window !== 'undefined' && !TESTE) addEventListener('hashchange', () => mirar(location.hash.slice(1)));
export const useAlvo = () => useSyncExternalStore(f => { ouvintesAlvo.add(f); return () => ouvintesAlvo.delete(f); }, () => alvo, () => '');

export function Elo({ para, prompt, onClick, ...p }) {
  const antes = () => CARGAS[para] && carregar(para).catch(() => {});
  const props = { ...p, onPointerEnter: antes, onFocus: antes, onClick: e => { mirar(prompt || ''); onClick?.(e); } };
  return TESTE ? <a href={caminho(para)} {...props} /> : <Link to={caminho(para) + (prompt ? `#${prompt}` : '')} {...props} />;
}
// Com a página parada, adianta o código das ferramentas mais usadas.
export function useAdiantar() {
  useEffect(() => {
    if (navigator.connection?.saveData) return;
    const t = setTimeout(() => ['estudar', ...Object.keys(PAGINAS).slice(0, 4), 'pomodoro'].forEach(id => carregar(id).catch(() => {})), 3500);
    return () => clearTimeout(t);
  }, []);
}
