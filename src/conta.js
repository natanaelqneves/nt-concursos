// Conta gratuita: cadastro, entrada e cópia do progresso na API em servidor/worker.js.
import { useSyncExternalStore } from 'react';
import { CONTA, TESTE } from './config.js';
import { estado, inicial, quandoSalvar, trocar } from './estado.js';

const CHAVE = 'ntc-conta', NADA = { acc: null, situacao: '', codigo: '' };
export const LIGADA = CONTA === 'opcional' || CONTA === 'obrigatoria';
// O link de teste mostra a tela de conta, mesmo desligada.
export const VISIVEL = LIGADA || TESTE;
export const OBRIGATORIA = CONTA === 'obrigatoria';
let C = NADA, relogio, rodando = false, denovo = false;
const ouvintes = new Set();
const definir = o => {
  C = { ...C, ...o };
  try { C.acc ? localStorage.setItem(CHAVE, JSON.stringify(C.acc)) : localStorage.removeItem(CHAVE); } catch { /* navegação privada */ }
  ouvintes.forEach(f => f());
};
if (typeof window !== 'undefined' && LIGADA) {
  const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)); } catch { return null; } };
  C = { ...NADA, acc: ler() };
  // Outra aba entrou, saiu ou salvou: acompanha a versão nova.
  addEventListener('storage', e => { if (e.key === CHAVE) { C = { ...C, acc: ler() }; ouvintes.forEach(f => f()); } });
}
export const useConta = () => useSyncExternalStore(f => { ouvintes.add(f); return () => ouvintes.delete(f); }, () => C, () => NADA);
export const conectada = c => !!c.acc && !c.acc.fim;

// O pomodoro e o som ficam fora: pertencem ao aparelho.
const separar = ({ t, som, ...o }) => structuredClone(o);
const pacote = () => separar(estado());

async function api(metodo, rota, corpo) {
  let r;
  try { r = await fetch(`/api/${rota}`, { method: metodo, headers: corpo ? { 'content-type': 'application/json' } : {}, body: corpo && JSON.stringify(corpo) }); }
  catch { throw Object.assign(new Error('Sem conexão. Confira a internet e tente de novo.'), { status: 0 }); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.erro || 'Erro no servidor. Tente de novo em instantes.'), { status: r.status });
  return j;
}
// A senha nunca sai do aparelho: só a chave derivada dela vai para o servidor.
async function chaveDe(email, senha) {
  const e = new TextEncoder(), sal = await crypto.subtle.digest('SHA-256', e.encode(`ntconcursos.com.br:${email}`));
  const k = await crypto.subtle.importKey('raw', e.encode(senha.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: 600000 }, k, 256);
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

const mesmo = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const lista = v => Array.isArray(v) && v.every(x => x && typeof x === 'object' && x.id);
// Junta três versões: b (última em comum), l (este aparelho) e r (conta). Vale quem mudou; se os dois mudaram, vale este aparelho.
// Nas listas, junta item por item, e o que foi excluído de um lado não volta.
export function juntar(b, l, r) {
  const o = {};
  for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) {
    const B = b?.[k], L = l[k], R = r[k];
    if (R === undefined) o[k] = L;
    else if (L === undefined) o[k] = R;
    else if (lista(L) && lista(R)) {
      const achar = (a, i) => (lista(a) ? a : []).find(x => x.id === i);
      o[k] = [...new Set([...R, ...L].map(x => x.id))].map(i => {
        const p = achar(B, i), m = achar(L, i), n = achar(R, i);
        if (m && n) return juntar(p, m, n);
        return p && mesmo(p, m || n) ? null : m || n;
      }).filter(Boolean);
    } else o[k] = mesmo(L, B) ? R : L;
  }
  return o;
}

const agendar = () => { if (!conectada(C)) return; clearTimeout(relogio); relogio = setTimeout(sincronizar, 4000); };
// Devolve true quando este aparelho e a conta ficaram iguais.
export async function sincronizar() {
  if (!conectada(C)) return false;
  if (rodando) { denovo = true; return false; }
  rodando = true;
  clearTimeout(relogio);
  let ok = false;
  try {
    for (let i = 0; i < 4 && !ok; i++) {
      const g = await api('GET', `dados?v=${C.acc.versao}`);
      if (!C.acc) return false;
      if (g.dados) {
        const S = estado();
        trocar({ ...S, ...juntar(C.acc.base || separar(inicial()), pacote(), g.dados), t: S.t, som: S.som }, { calado: true });
        definir({ acc: { ...C.acc, base: g.dados, versao: g.versao } });
      } else if (g.versao !== C.acc.versao) definir({ acc: { ...C.acc, versao: g.versao, base: null } });
      const p = pacote();
      if (C.acc.base && mesmo(p, C.acc.base)) { ok = true; break; }
      try {
        const w = await api('PUT', 'dados', { versao: C.acc.versao, dados: p });
        definir({ acc: { ...C.acc, versao: w.versao, base: p } });
        ok = mesmo(pacote(), p);
      } catch (e) { if (e.status !== 409) throw e; }
    }
    definir({ situacao: `Salvo na conta às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.` });
  } catch (e) {
    if (e.status === 401 && C.acc) definir({ acc: { ...C.acc, fim: true }, situacao: 'Sua sessão terminou. Entre de novo para continuar salvando na conta.' });
    else definir({ situacao: `${e.message} Seus dados continuam neste aparelho.` });
  } finally { rodando = false; }
  if (denovo) { denovo = false; agendar(); }
  return ok;
}
export function iniciarConta() {
  if (!LIGADA) return undefined;
  const parar = quandoSalvar(agendar), voltar = () => { if (!document.hidden) sincronizar(); };
  sincronizar();
  document.addEventListener('visibilitychange', voltar);
  return () => { parar(); document.removeEventListener('visibilitychange', voltar); };
}

export const outraConta = email => C.acc?.fim && C.acc.email !== email;
// modo: criar, entrar ou recuperar.
export async function acessar(modo, { email, senha, aceite, codigo }) {
  const chave = await chaveDe(email, senha);
  const r = await api('POST', { criar: 'conta', entrar: 'entrar', recuperar: 'recuperar' }[modo], { email, chave, ...(modo === 'criar' && { aceite }), ...(modo === 'recuperar' && { codigo }) });
  definir({ acc: C.acc?.fim ? { ...C.acc, fim: false } : { email, versao: 0, base: null }, codigo: r.codigo || '', situacao: 'Salvando...' });
  await sincronizar();
}
export const guardeiCodigo = () => definir({ codigo: '' });
export async function sair() {
  try { await api('POST', 'sair', {}); } catch (e) { if (e.status !== 401) throw e; }
  esquecer();
}
// Tira a conta e os dados deste navegador; o tema escolhido fica.
export function esquecer() {
  const { tema } = estado();
  definir({ acc: null, situacao: '', codigo: '' });
  trocar({ ...inicial(), ...(tema && { tema }) }, { calado: true });
}
export async function excluirConta(senha) {
  await api('DELETE', 'conta', { chave: await chaveDe(C.acc.email, senha) });
  definir({ acc: null, situacao: '', codigo: '' });
}
