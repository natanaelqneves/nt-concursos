// API de contas do NT Concursos (Cloudflare Workers + D1). As páginas são arquivos estáticos; só /api/* passa por aqui.
//
// Senha: o navegador deriva uma chave com PBKDF2 (600 mil iterações) e envia só ela. O plano grátis da Cloudflare dá
// 10 ms de processamento por pedido, pouco para esse cálculo. Aqui a chave recebe sal próprio e HMAC com o segredo
// PEPPER, que fica fora do banco. Assim o banco sozinho não permite entrar nem testar senhas.
import ESQUEMA from './esquema.sql';

const DIAS = 30, LIMITE = 1_000_000, COOKIE = '__Host-nt';
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const aleatorio = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const agora = () => Math.floor(Date.now() / 1000);
const sha = async t => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));

async function hmac(env, texto) {
  const k = await crypto.subtle.importKey('raw', enc.encode(env.PEPPER), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(texto)));
}
function igual(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
class Erro extends Error {
  constructor(status, mensagem) { super(mensagem); this.status = status; }
}
const json = (dados, status = 200, extra = {}) => new Response(JSON.stringify(dados), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra },
});
const cookie = (valor, idade) => `${COOKIE}=${valor}; Path=/; Max-Age=${idade}; HttpOnly; Secure; SameSite=Lax`;

async function corpo(req) {
  if (!(req.headers.get('content-type') || '').startsWith('application/json')) throw new Erro(415, 'Formato inválido.');
  if (+(req.headers.get('content-length') || 0) > LIMITE + 2000) throw new Erro(413, 'Seus dados passaram do limite da conta.');
  const t = await req.text();
  if (enc.encode(t).length > LIMITE + 2000) throw new Erro(413, 'Seus dados passaram do limite da conta.');
  let c;
  try { c = JSON.parse(t); } catch { throw new Erro(400, 'Formato inválido.'); }
  if (!c || typeof c !== 'object' || Array.isArray(c)) throw new Erro(400, 'Formato inválido.');
  return c;
}
function lerEmail(v) {
  const e = typeof v === 'string' ? v.trim().toLowerCase() : '';
  if (e.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Erro(400, 'Confira o e-mail.');
  return e;
}
function lerChave(v) {
  if (typeof v !== 'string' || !/^[0-9a-f]{64}$/.test(v)) throw new Erro(400, 'Senha inválida.');
  return v;
}
const lerCodigo = v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
function novoCodigo() {
  const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 letras: 20 posições dão 100 bits
  return [...crypto.getRandomValues(new Uint8Array(20))].map(b => L[b % 32]).join('').replace(/(.{5})(?=.)/g, '$1-');
}

// Conta a tentativa antes de conferir a senha, para que pedidos simultâneos não escapem do limite.
async function limitar(env, chave, max, segundos) {
  const k = await hmac(env, 'limite:' + chave), t = agora();
  const r = await env.DB.prepare(
    `INSERT INTO tentativas (chave, total, expira) VALUES (?1, 1, ?2)
     ON CONFLICT(chave) DO UPDATE SET total = CASE WHEN expira < ?3 THEN 1 ELSE total + 1 END, expira = CASE WHEN expira < ?3 THEN ?2 ELSE expira END
     RETURNING total`).bind(k, t + segundos, t).first();
  if (r.total > max) throw new Erro(429, 'Muitas tentativas. Espere alguns minutos e tente de novo.');
}
const ip = req => req.headers.get('cf-connecting-ip') || 'local';

async function abrirSessao(env, conta) {
  const token = aleatorio(32), t = agora();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessoes WHERE conta = ? AND expira < ?').bind(conta, t),
    env.DB.prepare('INSERT INTO sessoes (token, conta, expira) VALUES (?, ?, ?)').bind(await sha(token), conta, t + DIAS * 86400),
  ]);
  return cookie(token, DIAS * 86400);
}
function lerToken(req) {
  const m = (req.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})(?:;|$)`));
  return m && m[1];
}
async function sessao(req, env) {
  const t = lerToken(req);
  const c = t && await env.DB.prepare('SELECT c.* FROM sessoes s JOIN contas c ON c.id = s.conta WHERE s.token = ? AND s.expira > ?').bind(await sha(t), agora()).first();
  if (!c) throw new Erro(401, 'Entre na sua conta.');
  return c;
}
const senhaDe = (env, sal, chave) => hmac(env, `senha:${sal}:${chave}`);
const codigoDe = (env, id, codigo) => hmac(env, `codigo:${id}:${codigo}`);

// Cria as tabelas que faltam no primeiro pedido de cada servidor. Assim o banco novo não precisa de nenhum comando.
let tabelas;
const preparar = env => tabelas ??= env.DB.batch(ESQUEMA.replace(/--.*/g, '').split(';').filter(x => x.trim()).map(x => env.DB.prepare(x))).catch(e => { tabelas = null; throw e; });

const rotas = {
  async 'POST /api/conta'(req, env) {
    const c = await corpo(req), email = lerEmail(c.email), chave = lerChave(c.chave);
    if (c.aceite !== true) throw new Erro(400, 'Aceite a política de privacidade para criar a conta.');
    await limitar(env, 'criar:' + ip(req), 10, 3600);
    const id = aleatorio(16), sal = aleatorio(16), codigo = novoCodigo(), quando = new Date().toISOString();
    const r = await env.DB.prepare('INSERT INTO contas (id, email, sal, senha, codigo, aceite, criada) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(email) DO NOTHING')
      .bind(id, email, sal, await senhaDe(env, sal, chave), await codigoDe(env, id, lerCodigo(codigo)), quando, quando).run();
    if (!r.meta.changes) throw new Erro(409, 'Já existe uma conta com este e-mail. Entre ou recupere a senha.');
    return json({ email, codigo }, 201, { 'set-cookie': await abrirSessao(env, id) });
  },
  async 'POST /api/entrar'(req, env) {
    const c = await corpo(req), email = lerEmail(c.email), chave = lerChave(c.chave);
    await limitar(env, 'entrar:' + ip(req), 30, 900);
    await limitar(env, 'entrar:' + email, 10, 900);
    const u = await env.DB.prepare('SELECT * FROM contas WHERE email = ?').bind(email).first();
    const h = await senhaDe(env, u ? u.sal : 'inexistente', chave);
    if (!u || !igual(h, u.senha)) throw new Erro(401, 'E-mail ou senha incorretos.');
    return json({ email }, 200, { 'set-cookie': await abrirSessao(env, u.id) });
  },
  // O código de recuperação vale uma vez. Usá-lo encerra todas as sessões e gera outro.
  async 'POST /api/recuperar'(req, env) {
    const c = await corpo(req), email = lerEmail(c.email), chave = lerChave(c.chave);
    await limitar(env, 'recuperar:' + ip(req), 10, 3600);
    await limitar(env, 'recuperar:' + email, 10, 3600);
    const u = await env.DB.prepare('SELECT * FROM contas WHERE email = ?').bind(email).first();
    const h = await codigoDe(env, u ? u.id : 'inexistente', lerCodigo(c.codigo));
    if (!u || !igual(h, u.codigo)) throw new Erro(401, 'E-mail ou código de recuperação incorretos.');
    const sal = aleatorio(16), codigo = novoCodigo();
    const r = await env.DB.prepare('UPDATE contas SET sal = ?, senha = ?, codigo = ? WHERE id = ? AND codigo = ?')
      .bind(sal, await senhaDe(env, sal, chave), await codigoDe(env, u.id, lerCodigo(codigo)), u.id, u.codigo).run();
    if (!r.meta.changes) throw new Erro(401, 'E-mail ou código de recuperação incorretos.');
    await env.DB.prepare('DELETE FROM sessoes WHERE conta = ?').bind(u.id).run();
    return json({ email, codigo }, 200, { 'set-cookie': await abrirSessao(env, u.id) });
  },
  async 'POST /api/sair'(req, env) {
    const t = lerToken(req);
    if (t) await env.DB.prepare('DELETE FROM sessoes WHERE token = ?').bind(await sha(t)).run();
    return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
  },
  // ?v=N evita baixar tudo de novo quando o aparelho já tem a última versão.
  async 'GET /api/dados'(req, env) {
    const u = await sessao(req, env), v = +new URL(req.url).searchParams.get('v') || 0;
    const p = await env.DB.prepare('SELECT versao, CASE WHEN versao = ?2 THEN NULL ELSE dados END AS dados FROM progresso WHERE conta = ?1').bind(u.id, v).first();
    return json({ email: u.email, versao: p ? p.versao : 0, dados: p && p.dados ? JSON.parse(p.dados) : null });
  },
  // Só grava se ninguém gravou depois da versão que o aparelho conhece; senão, 409 e o aparelho junta os dados.
  async 'PUT /api/dados'(req, env) {
    const u = await sessao(req, env), c = await corpo(req);
    if (!Number.isInteger(c.versao) || c.versao < 0 || !c.dados || typeof c.dados !== 'object' || Array.isArray(c.dados)) throw new Erro(400, 'Formato inválido.');
    const texto = JSON.stringify(c.dados), quando = new Date().toISOString();
    if (enc.encode(texto).length > LIMITE) throw new Erro(413, 'Seus dados passaram do limite da conta.');
    const r = c.versao === 0
      ? await env.DB.prepare('INSERT INTO progresso (conta, versao, dados, atualizado) VALUES (?, 1, ?, ?) ON CONFLICT(conta) DO NOTHING').bind(u.id, texto, quando).run()
      : await env.DB.prepare('UPDATE progresso SET versao = versao + 1, dados = ?, atualizado = ? WHERE conta = ? AND versao = ?').bind(texto, quando, u.id, c.versao).run();
    if (!r.meta.changes) throw new Erro(409, 'Outro aparelho salvou antes.');
    return json({ versao: c.versao + 1 });
  },
  async 'DELETE /api/conta'(req, env) {
    const u = await sessao(req, env), c = await corpo(req), chave = lerChave(c.chave);
    await limitar(env, 'excluir:' + u.id, 10, 900);
    if (!igual(await senhaDe(env, u.sal, chave), u.senha)) throw new Erro(403, 'Senha incorreta.');
    await env.DB.batch([
      env.DB.prepare('DELETE FROM progresso WHERE conta = ?').bind(u.id),
      env.DB.prepare('DELETE FROM sessoes WHERE conta = ?').bind(u.id),
      env.DB.prepare('DELETE FROM contas WHERE id = ?').bind(u.id),
    ]);
    return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
  },
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      if (!env.DB) throw new Erro(404, 'Este site está sem cadastro de contas.');
      if (!env.PEPPER || env.PEPPER.length < 32) throw new Error('Segredo PEPPER ausente ou curto');
      const rota = rotas[`${req.method} ${url.pathname}`];
      if (!rota) throw new Erro(404, 'Endereço não encontrado.');
      // Só aceita alterações vindas das páginas do próprio site.
      if (req.method !== 'GET' && req.headers.get('origin') !== url.origin) throw new Erro(403, 'Origem não permitida.');
      await preparar(env);
      return await rota(req, env);
    } catch (e) {
      if (e instanceof Erro) return json({ erro: e.message }, e.status);
      console.error(e);
      return json({ erro: 'Erro no servidor. Tente de novo em instantes.' }, 500);
    }
  },
  // Limpeza diária de sessões e contadores vencidos.
  async scheduled(_, env) {
    if (!env.DB) return;
    await preparar(env);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM sessoes WHERE expira < ?').bind(agora()),
      env.DB.prepare('DELETE FROM tentativas WHERE expira < ?').bind(agora()),
    ]);
  },
};
