// Player do site: um único <audio>, que continua tocando enquanto a pessoa navega e aparece na tela de bloqueio do celular.
import { useSyncExternalStore } from 'react';
import MUSICAS from './dados/musicas.json';
import { arquivo } from './config.js';
import { estado, mudar } from './estado.js';

// Sons gerados no próprio aparelho, sem baixar nada e sem direito autoral de terceiros.
export const SONS = [
  { id: 'chuva', n: 'Chuva', d: 'Constante, cobre conversa e rua' },
  { id: 'marrom', n: 'Ruído marrom', d: 'Grave e abafado, para concentrar' },
  { id: 'ondas', n: 'Ondas', d: 'Vai e volta devagar' },
];
export const FAIXAS = [...MUSICAS.map((m, i) => ({ id: `m${i}`, d: 'Música do NT Concursos', ...m })), ...SONS];
export const temMusica = MUSICAS.length > 0;

let audio, subida, agora = { tocando: false, erro: '', semVolume: false };
const ouvintes = new Set(), sons = {}, prontos = {};
const definir = o => { agora = { ...agora, ...o }; ouvintes.forEach(f => f()); };
const parado = { tocando: false, erro: '', semVolume: false };
export const useSom = () => useSyncExternalStore(f => { ouvintes.add(f); return () => ouvintes.delete(f); }, () => agora, () => parado);
export const faixaAtual = S => FAIXAS.find(f => f.id === S.som.faixa) || FAIXAS[0];

// Monta 24 segundos de som em WAV. O fim é misturado com o começo para o laço não dar estalo.
function gerar(id) {
  const taxa = 22050, n = taxa * 24, sobra = taxa * 2, x = new Float32Array(n + sobra);
  let grave = 0, a = 0, b = 0, c = 0;
  for (let i = 0; i < x.length; i++) {
    const r = Math.random() * 2 - 1;
    grave = (grave + 0.02 * r) / 1.02;
    if (id === 'marrom') { x[i] = grave * 3.2; continue; }
    a = 0.997 * a + r * 0.029; b = 0.985 * b + r * 0.032; c = 0.95 * c + r * 0.048;
    const rosa = a + b + c + r * 0.05;
    if (id === 'chuva') x[i] = rosa * 0.55 + (Math.random() < 0.0009 ? r * 0.35 : 0);
    else { const f = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (taxa * 8)); x[i] = rosa * (0.12 + 0.6 * f ** 2) + grave * 1.2; }
  }
  const pcm = new Int16Array(n);
  let pico = 0;
  for (let i = 0; i < n; i++) {
    if (i < sobra) { const k = i / sobra; x[i] = x[i] * Math.sqrt(k) + x[n + i] * Math.sqrt(1 - k); }
    pico = Math.max(pico, Math.abs(x[i]));
  }
  for (let i = 0; i < n; i++) pcm[i] = x[i] / pico * 11000;
  const h = new DataView(new ArrayBuffer(44)), t = (p, s) => [...s].forEach((l, i) => h.setUint8(p + i, l.charCodeAt(0)));
  t(0, 'RIFF'); h.setUint32(4, 36 + n * 2, true); t(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, taxa, true); h.setUint32(28, taxa * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); t(36, 'data'); h.setUint32(40, n * 2, true);
  sons[id] = new Blob([h, pcm], { type: 'audio/wav' });
  return URL.createObjectURL(sons[id]);
}
const endereco = f => f.arquivo ? arquivo(`musicas/${f.arquivo}`) : prontos[f.id] ??= gerar(f.id);

// O som entra aos poucos, em 4 segundos, até o volume escolhido.
function subir() {
  clearInterval(subida);
  const inicio = Date.now();
  audio.volume = 0;
  subida = setInterval(() => {
    const p = Math.min(1, (Date.now() - inicio) / 4000);
    audio.volume = estado().som.vol * p;
    if (p === 1) clearInterval(subida);
  }, 80);
}
function preparar() {
  if (audio) return;
  audio = new Audio();
  // No iPhone, o navegador não deixa o site mudar o volume.
  audio.volume = 0.5;
  if (audio.volume !== 0.5) definir({ semVolume: true });
  audio.onplay = () => definir({ tocando: true, erro: '' });
  audio.onpause = () => definir({ tocando: false });
  // No fim de uma música, toca a próxima e volta à primeira, sem emendar nos sons contínuos.
  audio.onended = () => { const ms = FAIXAS.filter(f => f.arquivo), i = ms.indexOf(faixaAtual(estado())); tocar(ms[(i + 1) % ms.length].id); };
  audio.onerror = () => {
    // Páginas com regras rígidas recusam endereços blob: tenta o mesmo som embutido no endereço.
    if (audio.src.startsWith('blob:')) {
      const id = audio.dataset.id, l = new FileReader();
      l.onload = () => { prontos[id] = l.result; delete audio.dataset.id; tocar(); };
      l.readAsDataURL(sons[id]);
    } else definir({ tocando: false, erro: 'Não consegui tocar este som neste navegador.' });
  };
  const m = navigator.mediaSession;
  if (m) for (const [k, f] of [['play', () => tocar()], ['pause', () => pausar()], ['nexttrack', () => trocarFaixa(1)], ['previoustrack', () => trocarFaixa(-1)]]) m.setActionHandler(k, f);
}
export async function tocar(id) {
  if (id && id !== estado().som.faixa) mudar(S => { S.som.faixa = id; });
  preparar();
  const f = faixaAtual(estado()), url = endereco(f);
  if (audio.dataset.id !== f.id) { audio.src = url; audio.dataset.id = f.id; audio.loop = !f.arquivo; }
  if (audio.paused) subir();
  if (navigator.mediaSession) navigator.mediaSession.metadata = new MediaMetadata({ title: f.n, artist: 'NT Concursos' });
  try { await audio.play(); } catch (e) { if (e.name === 'NotAllowedError') definir({ tocando: false, erro: 'O navegador bloqueou o som. Toque em Tocar de novo.' }); }
}
export const pausar = () => audio?.pause();
export const alternar = () => agora.tocando ? pausar() : tocar();
export function trocarFaixa(n) {
  const i = FAIXAS.indexOf(faixaAtual(estado()));
  tocar(FAIXAS[(i + n + FAIXAS.length) % FAIXAS.length].id);
}
export function volume(v) {
  mudar(S => { S.som.vol = v; });
  clearInterval(subida);
  if (audio) audio.volume = v;
}
