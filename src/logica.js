import PROMPTS from './dados/prompts.json';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const hoje = () => iso(new Date());
export const data = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
export const somar = (s, n) => { const d = data(s); d.setDate(d.getDate() + n); return iso(d); };
export const distancia = (a, b) => Math.round((data(b) - data(a)) / 864e5);
export const br = s => data(s).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: s.slice(0, 4) === hoje().slice(0, 4) ? undefined : 'numeric' });
export const tempo = m => m >= 60 ? `${m / 60 | 0}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` : `${m} min`;
export const num = (x, d = 2) => x.toLocaleString('pt-BR', { maximumFractionDigits: d });
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
export const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const limitar = (v, min, max, padrao) => Math.min(max, Math.max(min, Math.round(+v) || padrao));
export const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
export async function copiar(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* tenta pelo modo antigo */ }
  const a = document.createElement('textarea');
  a.value = t; a.style.cssText = 'position:fixed;opacity:0';
  document.body.append(a); a.select();
  const ok = document.execCommand('copy');
  a.remove();
  return ok;
}

// ---------- Prompts
export const CAMPOS = { cargo: 'cargo', banca: 'banca', materia: 'matéria', assunto: 'assunto', horas: 'horas', prova: 'data da prova' };
export const valor = (d, k) => { const v = (d[k] || '').trim(); return k === 'prova' && v ? v.split('-').reverse().join('/') : v; };
export const prompt = id => PROMPTS.find(p => p.id === id);
export const textoPrompt = (t, d) => t.replace(/\{(\w+)\}/g, (_, k) => valor(d, k) || `[${CAMPOS[k]}]`).replace(/\[\[/g, '[').replace(/\]\]/g, ']');
// Quebra o texto em partes: normal, preenchida (com dado da pessoa) ou lacuna.
export const partesPrompt = (t, d) => t.split(/(\{\w+\}|\[\[[^\]]+\]\])/).filter(Boolean).map(x => {
  const k = x.match(/^\{(\w+)\}$/)?.[1];
  if (k) return valor(d, k) ? ['cheio', valor(d, k)] : ['falta', `[${CAMPOS[k]}]`];
  return x.startsWith('[[') ? ['falta', x.slice(1, -1)] : ['texto', x];
});
export const faltando = (t, d) => Object.keys(CAMPOS).filter(k => t.includes(`{${k}}`) && !valor(d, k)).map(k => CAMPOS[k]);

// ---------- Edital e cronograma
export const pct = ms => {
  const t = ms.flatMap(m => m.t);
  return t.length ? Math.round(t.reduce((a, x) => a + (x.T ? 1 : 0) + (x.Q ? 1 : 0) + (x.R ? 1 : 0), 0) / t.length / 3 * 100) : 0;
};
export function incluirMateria(S, nome, assuntos) {
  const n = nome.trim();
  if (!n) return null;
  let m = S.ed.find(x => norm(x.n) === norm(n));
  if (!m) { m = { id: uid(), n, p: 2, d: 2, t: [] }; S.ed.push(m); }
  assuntos.split(/[\n;]+/).map(x => x.trim()).filter(Boolean).forEach(x => { if (!m.t.some(y => y.n === x)) m.t.push({ id: uid(), n: x }); });
  return m.id;
}
export function marcarTopico(S, mid, tid, k) {
  const m = S.ed.find(x => x.id === mid), x = m.t.find(t => t.id === tid);
  x[k] = !x[k];
  if (k !== 'T') return;
  if (x.T && !S.rv.some(r => r.src === tid)) S.rv.push({ id: uid(), src: tid, n: x.n, m: m.n, k: 0, due: somar(hoje(), S.ri[0]) });
  if (!x.T) S.rv = S.rv.filter(r => !(r.src === tid && r.k === 0));
}
export function excluirMateria(S, id) {
  const m = S.ed.find(x => x.id === id);
  S.ed = S.ed.filter(x => x.id !== id);
  S.rv = S.rv.filter(r => !m.t.some(t => t.id === r.src));
}
const EXEMPLO = [{ n: 'Português', p: 3, d: 2 }, { n: 'Direito Constitucional', p: 2, d: 3 }, { n: 'Raciocínio Lógico', p: 2, d: 3 }, { n: 'Informática', p: 1, d: 1 }];
// Rodízio com peso: a cada bloco entra a matéria mais atrasada em relação ao peso dela, sem repetir a anterior. null é revisão.
export function semana(S) {
  const ms = S.ed.length ? S.ed : EXEMPLO, w = ms.map(m => m.p + m.d - 1), soma = w.reduce((a, b) => a + b, 0), c = w.map(() => 0);
  return S.cr.h.map(h => {
    const n = Math.floor(h * 60 / S.cr.b + 1e-9), dia = [];
    let ultima = -1;
    for (let i = 0; i < n; i++) {
      if (i === 0 && S.cr.rev && n > 1) { dia.push(null); continue; }
      w.forEach((x, j) => { c[j] += x; });
      let k = -1;
      c.forEach((x, j) => { if ((j !== ultima || ms.length === 1) && (k < 0 || x > c[k])) k = j; });
      c[k] -= soma; ultima = k; dia.push(ms[k].n);
    }
    return dia;
  });
}

// ---------- Revisões, flashcards e erros
export const revHoje = S => S.rv.filter(x => x.due <= hoje());
export const cartoesHoje = S => S.fc.filter(c => c.due <= hoje());
export const errosHoje = S => S.err.filter(x => x.ok < 2 && x.due <= hoje());
export const novoErro = o => ({ id: uid(), q: '', m: '', a: '', o: '', r: '', ok: 0, due: somar(hoje(), 1), ...o });
export function revisar(S, id) {
  const x = S.rv.find(r => r.id === id);
  if (x.src) S.ed.forEach(m => m.t.forEach(t => { if (t.id === x.src) t.R = true; }));
  if (x.k + 1 < S.ri.length) {
    x.due = somar(hoje(), Math.max(1, S.ri[x.k + 1] - S.ri[x.k])); x.k++;
    return `Próxima revisão em ${br(x.due)}.`;
  }
  S.rv = S.rv.filter(r => r.id !== id);
  return 'Ciclo de revisões concluído.';
}
const CAIXAS = [0, 1, 3, 7, 15, 30];
export function responderCartao(S, id, certo) {
  const i = S.fc.findIndex(c => c.id === id), c = S.fc[i];
  if (certo) { c.b = Math.min(5, c.b + 1); c.due = somar(hoje(), CAIXAS[c.b]); return; }
  S.fc.splice(i, 1); c.b = 0; c.due = hoje(); S.fc.push(c);
}
export function lerCartoes(texto) {
  const linhas = texto.split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('```')), ok = [], ruins = [];
  linhas.forEach(x => { const i = x.indexOf(';'); if (i > 0 && x.slice(i + 1).trim()) ok.push({ id: uid(), q: x.slice(0, i).trim(), a: x.slice(i + 1).trim(), b: 0, due: hoje() }); else ruins.push(x); });
  return { ok, ruins };
}
export function sortear(S, n) {
  const todos = S.ed.flatMap(m => m.t.filter(t => t.T).map(t => ({ m: m.n, a: t.n }))), uso = todos.map(() => 0), saida = [];
  let ultimo = null;
  while (saida.length < n) {
    const c = todos.map((x, i) => ({ x, i, s: uso[i] * 4 + (ultimo?.m === x.m ? 2 : 0) + Math.random() })).filter(o => o.x !== ultimo).sort((a, b) => a.s - b.s)[0];
    uso[c.i]++; ultimo = c.x; saida.push({ ...c.x, r: null });
  }
  return saida;
}

// ---------- Simulado, nota e redação
export const restante = x => x.end ? Math.max(0, x.end - Date.now()) : x.left;
export const relogio = (ms, horas) => {
  const s = Math.ceil(ms / 1e3), z = x => String(x).padStart(2, '0');
  return horas ? `${s / 3600 | 0}:${z((s / 60 | 0) % 60)}:${z(s % 60)}` : `${z(s / 60 | 0)}:${z(s % 60)}`;
};
export function alternarTempo(x) {
  if (x.end) { x.left = restante(x); x.end = 0; return; }
  if (!x.left) x.left = x.l * 6e4;
  x.end = Date.now() + x.left;
}
export const gabarito = s => [...s.g.toUpperCase()].filter(c => s.t.includes(c) || c === 'X');
export function corrigir(s) {
  const r = { certas: 0, erradas: 0, brancas: 0, anuladas: 0 };
  gabarito(s).slice(0, s.n).forEach((k, i) => { const m = s.r[i + 1]; r[k === 'X' ? 'anuladas' : !m ? 'brancas' : m === k ? 'certas' : 'erradas']++; });
  r.validas = r.certas + r.erradas + r.brancas;
  r.nota = r.validas ? (r.certas - r.erradas * s.p) / r.validas * 100 : 0;
  return r;
}
export function calcularNota(N) {
  let g = 0, m = 0;
  N.rows.forEach(r => { g += (r.a - r.e * N.pen) * r.p; m += r.q * r.p; });
  const ruim = N.rows.find(r => r.a + r.e > r.q), falta = m * N.min / 100 - g;
  if (ruim) return ['–', `Em ${ruim.n || 'uma matéria'}, acertos e erros passam do total de questões.`];
  if (!m) return ['–', 'Preencha as questões para ver a nota.'];
  return [`${num(g / m * 100, 1)}%`, `${num(g)} de ${num(m)} pontos. ${falta <= 1e-9 ? `Acima do mínimo de ${num(N.min)}%.` : `Faltam ${num(falta)} pontos para ${num(N.min)}%.`}${N.ex ? ' Números de exemplo: troque pelos seus.' : ''}`];
}
export const linhas = d => d.txt.trim() ? d.txt.trimEnd().split('\n').reduce((a, p) => a + Math.max(1, Math.ceil(p.length / d.c)), 0) : 0;

// ---------- Registro e painel
export const minutosHoje = S => S.log.filter(x => x.d === hoje()).reduce((a, x) => a + x.min, 0);
export function desempenho(S) {
  const L = S.log.filter(x => x.q), por = {};
  L.forEach(x => { const b = por[x.m] ??= { q: 0, a: 0 }; b.q += x.q; b.a += x.a; });
  const materias = Object.entries(por).map(([n, b]) => ({ n, ...b, p: b.a / b.q * 100 })).sort((a, b) => (a.q < 20) - (b.q < 20) || a.p - b.p);
  const fraca = materias.find(x => x.q >= 20 && !['Simulado', 'Sem matéria', 'Redação', 'Treino misturado'].includes(x.n));
  const segunda = somar(hoje(), -((new Date().getDay() + 6) % 7));
  const semanas = Array.from({ length: 7 }, (_, i) => {
    const d = somar(segunda, (i - 6) * 7), f = somar(d, 6), l = L.filter(x => x.d >= d && x.d <= f), q = l.reduce((a, x) => a + x.q, 0);
    return { d, q, p: q ? Math.round(l.reduce((a, x) => a + x.a, 0) / q * 100) : 0 };
  });
  return { materias, fraca, semanas };
}
export function contagem(prova) {
  const g = prova ? distancia(hoje(), prova) : NaN;
  if (isNaN(g)) return '';
  return g > 1 ? `Faltam ${g} dias para a prova.` : g === 1 ? 'A prova é amanhã.' : g === 0 ? 'A prova é hoje. Boa prova!' : 'A data da prova já passou.';
}
