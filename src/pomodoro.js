// O relógio guarda a hora do fim, então continua certo mesmo se o navegador pausar a aba.
import { aviso, estado, mudar, pomodoroInicial, reler } from './estado.js';
import { hoje, uid, valor } from './logica.js';
import { pausar, tocar } from './som.js';

export const FASES = ['Foco', 'Pausa', 'Pausa longa'];
export const PRESETS = [[25, 5, 15], [50, 10, 20], [90, 15, 30]];
const dura = t => t.cfg[t.fase] * 6e4;
export const estaNoComeco = t => !t.end && t.left === dura(t);
let ac, tela;

const liberarAviso = () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { /* sem som */ } };
function apitar(foco) {
  try {
    [0, 0.35, 0.7].forEach(s => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + s;
      o.frequency.value = foco ? 880 : 660;
      g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.3);
    });
  } catch { /* sem som */ }
  try { navigator.vibrate?.([300, 150, 300]); } catch { /* sem vibração */ }
}
async function telaLigada(sim) {
  try {
    if (sim && !tela) { tela = await navigator.wakeLock.request('screen'); tela.onrelease = () => { tela = null; }; }
    else if (!sim) { await tela?.release(); tela = null; }
  } catch { /* navegador sem suporte */ }
}
function avancar(S, concluiu) {
  const t = S.t;
  if (t.fase === 0) {
    if (concluiu) { t.n++; S.log.push({ id: uid(), d: hoje(), m: valor(S.d, 'materia') || 'Sem matéria', min: t.cfg[0], q: 0, a: 0 }); }
    t.fase = t.n >= 4 ? 2 : 1;
  } else { if (t.fase === 2) t.n = 0; t.fase = 0; }
  t.end = 0; t.left = dura(t);
}
export function iniciarOuPausar() {
  const { t, som } = estado(), liga = !t.end;
  liberarAviso();
  mudar(S => { if (S.t.end) { S.t.left = Math.max(0, S.t.end - Date.now()); S.t.end = 0; } else S.t.end = Date.now() + S.t.left; });
  telaLigada(liga);
  if (som.foco) { if (liga && t.fase === 0) tocar(); else pausar(); }
}
export function pular() { mudar(S => avancar(S, false)); telaLigada(false); if (estado().som.foco) pausar(); }
export function zerar() { mudar(S => { S.t = { ...pomodoroInicial(), cfg: S.t.cfg }; S.t.left = dura(S.t); }); telaLigada(false); if (estado().som.foco) pausar(); }
export function escolher(cfg) { mudar(S => { S.t.cfg = cfg; S.t.end = 0; S.t.left = dura(S.t); }); telaLigada(false); if (estado().som.foco) pausar(); }
export function ajustar(i, v) {
  mudar(S => { const t = S.t, novo = estaNoComeco(t); t.cfg[i] = v; if (novo) t.left = dura(t); else if (!t.end) t.left = Math.min(t.left, dura(t)); });
}
// Roda uma vez no site inteiro. Conclui o pomodoro, o simulado e a redação quando o tempo acaba, em qualquer página.
export function vigiar() {
  const passou = x => x.end && Date.now() >= x.end;
  const conferir = () => {
    const S = estado();
    if (!passou(S.t) && !passou(S.sim) && !passou(S.rd)) return;
    reler();
    const A = estado();
    if (passou(A.t)) {
      const foco = A.t.fase === 0;
      mudar(N => avancar(N, true));
      telaLigada(false);
      if (A.som.foco && foco) pausar();
      apitar(!foco);
      aviso(foco ? 'Foco concluído e anotado no registro. Hora da pausa.' : 'Pausa encerrada. Pronto para o próximo foco?');
    }
    for (const [k, nome] of [['sim', 'do simulado'], ['rd', 'da redação']]) if (passou(A[k])) { mudar(N => { N[k].end = 0; N[k].left = 0; }); aviso(`O tempo ${nome} acabou.`); }
  };
  const volta = () => { if (!document.hidden) { conferir(); if (estado().t.end) telaLigada(true); } };
  const i = setInterval(conferir, 250);
  document.addEventListener('visibilitychange', volta);
  addEventListener('pointerdown', liberarAviso, { once: true });
  return () => { clearInterval(i); document.removeEventListener('visibilitychange', volta); };
}
