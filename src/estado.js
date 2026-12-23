// Tudo que a pessoa preenche fica em um único objeto, salvo no navegador na chave "ntc-prompts".
import { useSyncExternalStore } from 'react';

const CHAVE = 'ntc-prompts';

export const pomodoroInicial = () => ({ cfg: [25, 5, 15], fase: 0, n: 0, end: 0, left: 25 * 6e4 });
export const inicial = () => ({
  d: {}, fav: [], cat: 'todos', pf: [], ed: [], rv: [], err: [], mix: [], fc: [], log: [], ri: [1, 7, 30],
  cr: { h: [2, 2, 2, 2, 2, 3, 0], b: 50, rev: true },
  rd: { tema: '', txt: '', l: 60, min: 20, max: 30, c: 65, left: 36e5, end: 0, ck: {} },
  sim: { n: 20, t: 'ABCDE', l: 60, left: 36e5, end: 0, r: {}, g: '', p: 0, done: false },
  nota: { pen: 0, min: 60, ex: true, rows: [{ n: 'Português', q: 20, a: 15, e: 5, p: 1 }, { n: 'Específicas', q: 30, a: 21, e: 9, p: 2 }] },
  // Só deste aparelho: não vão para a conta.
  t: pomodoroInicial(),
  som: { v: 2, faixa: 'foco-profundo', vol: 0.35, foco: true },
});

const PADRAO = inicial();
const ouvintes = new Set(), aoSalvar = new Set();
let S = PADRAO, avisoAtual = null, relogioAviso;

// som.v: quem tinha o padrão antigo (chuva, volume alto) passa uma vez para o começo calmo.
function ler() {
  try {
    const o = JSON.parse(localStorage.getItem(CHAVE)) || {}, z = inicial();
    return { ...z, ...o, t: { ...z.t, ...o.t }, som: o.som?.v === 2 ? { ...z.som, ...o.som } : { ...z.som, foco: o.som?.foco ?? true } };
  } catch { return inicial(); }
}
const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch { /* navegação privada ou sem espaço */ } };
const emitir = () => ouvintes.forEach(f => f());
const assinar = f => { ouvintes.add(f); return () => ouvintes.delete(f); };

if (typeof window !== 'undefined') {
  S = ler();
  // Mantém iguais as abas abertas ao mesmo tempo.
  addEventListener('storage', e => { if (e.key === CHAVE) { S = ler(); emitir(); } });
}

export const estado = () => S;
export const useEstado = () => useSyncExternalStore(assinar, estado, () => PADRAO);
export const useAviso = () => useSyncExternalStore(assinar, () => avisoAtual, () => null);
export const quandoSalvar = f => { aoSalvar.add(f); return () => aoSalvar.delete(f); };

export function aviso(texto, desfazer) {
  clearTimeout(relogioAviso);
  avisoAtual = texto ? { texto, desfazer } : null;
  relogioAviso = setTimeout(() => { avisoAtual = null; emitir(); }, 8000);
  emitir();
}
export function trocar(novo, { calado } = {}) {
  S = novo;
  gravar();
  emitir();
  if (!calado) aoSalvar.forEach(f => f());
}
// Altera uma cópia. Com mensagem, mostra o aviso com a opção de desfazer.
export function mudar(fn, mensagem) {
  const antes = S, novo = structuredClone(S), msg = fn(novo) || mensagem;
  trocar(novo);
  if (msg) aviso(msg, () => { trocar({ ...antes, t: S.t, som: S.som }); aviso(null); });
}
// Antes de concluir um relógio, confere se outra aba já concluiu.
export const reler = () => { S = ler(); };

export const useMontado = () => useSyncExternalStore(() => () => {}, () => true, () => false);
