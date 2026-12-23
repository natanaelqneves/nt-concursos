// Gera em ./publico o site do domínio: uma página HTML pronta por endereço, sitemap, robots e ads.txt.
// Uso: node montar.js
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';

const RAIZ = import.meta.dirname, SAIDA = path.join(RAIZ, 'publico'), C = JSON.parse(fs.readFileSync(path.join(RAIZ, 'config.json'), 'utf8'));
const exigir = (ok, msg) => { if (!ok) throw new Error(`config.json: ${msg}`); };
exigir(!C.adsense_id || /^ca-pub-\d{16}$/.test(C.adsense_id), 'adsense_id deve ter o formato ca-pub- e 16 números');
exigir(/^\d*$/.test(C.adsense_bloco), 'adsense_bloco deve ter só números');
exigir(['opcional', 'obrigatoria', 'desligada'].includes(C.conta), 'conta deve ser opcional, obrigatoria ou desligada');
exigir(!C.spotify || C.spotify.startsWith('https://open.spotify.com/'), 'spotify deve ser um link de open.spotify.com');

const BANCO = C.banco_id = process.env.BANCO_ID || C.banco_id || '';
exigir(!BANCO || /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(BANCO), 'banco_id deve ser o ID do banco D1, como 1a2b3c4d-1111-2222-3333-123456789abc');
exigir(typeof C.workers_dev === 'boolean', 'workers_dev deve ser true ou false, sem aspas');

const KITS = JSON.parse(fs.readFileSync(path.join(RAIZ, 'src/dados/kits.json'), 'utf8'));
for (const [id, k] of Object.entries(KITS)) if (k.url && (!k.url.startsWith('https://') || !k.loja)) throw new Error(`kits.json: o kit ${id} precisa de link https e nome da loja`);

await build({ root: RAIZ, mode: 'dominio', logLevel: 'warn' });
const servidor = path.join(RAIZ, 'node_modules/.montagem');
await build({ root: RAIZ, mode: 'dominio', logLevel: 'warn', publicDir: false, build: { ssr: 'src/servidor.jsx', outDir: servidor, manifest: false } });
const { ARTIGOS, GRUPOS, OUTRAS, caminho, desenhar, pagina, titulo } = await import(path.join(servidor, 'servidor.js'));

const base = C.endereco.replace(/\/$/, ''), hoje = new Date().toLocaleDateString('sv', { timeZone: 'America/Fortaleza' });
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`), resumo = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);
const modelo = fs.readFileSync(path.join(SAIDA, 'index.html'), 'utf8'), manifesto = JSON.parse(fs.readFileSync(path.join(SAIDA, '.vite/manifest.json'), 'utf8'));
fs.rmSync(path.join(SAIDA, '.vite'), { recursive: true });
const arquivos = Object.values(manifesto), fonte = arquivos.flatMap(x => x.assets || []).find(x => x.endsWith('.woff2')), icone = Object.entries(manifesto).find(([k]) => k.startsWith('src/marca/icone.'))?.[1].file || arquivos.flatMap(x => x.assets || []).find(x => /icone-/.test(x));
exigir(icone, 'falta src/marca/icone.svg ou .png');

// Código da página atual, para o navegador baixar junto com o HTML.
function partes(id) {
  const nome = ARTIGOS[id] ? 'Artigo' : ['sobre', 'contato', 'privacidade', '404'].includes(id) ? 'Textos' : id[0].toUpperCase() + id.slice(1), vistos = new Set();
  const seguir = k => { const x = manifesto[k]; if (!x || vistos.has(x.file) || x.isEntry) return; vistos.add(x.file); x.imports?.forEach(seguir); };
  if (!manifesto[`src/paginas/${nome}.jsx`]) throw new Error(`Página sem código: ${id}`);
  seguir(`src/paginas/${nome}.jsx`);
  if (ARTIGOS[id]) seguir(`src/artigos/${id}.md?raw`);
  return [...vistos];
}
// Dados do artigo para o Google. O autor é o site.
function dadosArtigo(id, url) {
  const a = ARTIGOS[id], site = { '@type': 'Organization', name: 'NT Concursos', url: `${base}/`, logo: `${base}/marca/icone-180.png` };
  const artigo = { '@type': 'Article', headline: a.t, description: a.d, inLanguage: 'pt-BR', datePublished: a.data, dateModified: a.revisado || a.data, author: site, publisher: site, image: `${base}/marca/compartilhar.png`, mainEntityOfPage: url };
  const trilha = { '@type': 'BreadcrumbList', itemListElement: [['Artigos', base + caminho('artigos')], [a.t, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) };
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [artigo, trilha] }).replace(/</g, '\\u003c')}</script>`;
}
function cabeca(id) {
  const t = esc(titulo(id)), p = pagina(id), d = esc(p.d), url = base + caminho(id);
  return [
    `<title>${t}</title><meta name="description" content="${d}">`,
    p.fora ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="${ARTIGOS[id] ? 'article' : 'website'}"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="NT Concursos"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${url}"><meta property="og:image" content="${base}/marca/compartilhar.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`,
    `<meta name="theme-color" content="#08110e"><link rel="icon" href="/${icone}"><link rel="apple-touch-icon" href="/marca/icone-180.png"><link rel="preload" href="/${fonte}" as="font" type="font/woff2" crossorigin>`,
    ...partes(id).map(f => `<link rel="modulepreload" crossorigin href="/${f}">`),
    ARTIGOS[id] && dadosArtigo(id, url),
    C.adsense_id && id !== '404' && `<meta name="google-adsense-account" content="${C.adsense_id}">`,
    // Sem código de anúncio nas páginas de aviso ou com pouco texto.
    C.adsense_id && !['404', 'conta', 'contato', 'privacidade'].includes(id) && `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${C.adsense_id}" crossorigin="anonymous"></script>`,
  ].filter(Boolean).join('\n');
}
const registro = path.join(RAIZ, 'lastmod.json'), antes = fs.existsSync(registro) ? JSON.parse(fs.readFileSync(registro, 'utf8')) : {}, datas = {};
const ids = [...GRUPOS.flatMap(g => g[1]), ...Object.keys(OUTRAS), ...Object.keys(ARTIGOS)];
for (const id of ids) {
  const corpo = await desenhar(id), html = modelo.replace('<!--cabeca-->', () => cabeca(id)).replace('<div id="raiz"></div>', () => `<div id="raiz" data-pagina="${id}">${corpo}</div>`);
  const destino = path.join(SAIDA, id === '404' ? '404.html' : path.join(caminho(id), 'index.html'));
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, html);
  // A data do sitemap só muda quando o conteúdo da página muda.
  if (!pagina(id).fora) { const k = resumo(titulo(id) + pagina(id).d + corpo.replace(/\/assets\/[^"]+/g, '')); datas[id] = antes[id]?.k === k ? antes[id] : { k, d: hoje }; }
}
fs.writeFileSync(registro, `${JSON.stringify(datas, null, 1)}\n`);
const gravar = (f, t) => fs.writeFileSync(path.join(SAIDA, f), t);
gravar('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.entries(datas).map(([id, x]) => `<url><loc>${base + caminho(id)}</loc><lastmod>${x.d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
gravar('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`);
// Licenças das bibliotecas usadas nas páginas, como elas pedem.
const pacotes = JSON.parse(fs.readFileSync(path.join(RAIZ, 'package-lock.json'), 'utf8')).packages;
gravar('licencas.txt', Object.entries(pacotes).filter(([k, v]) => k && !v.dev).map(([k, v]) => {
  const pasta = path.join(RAIZ, k), f = fs.existsSync(pasta) && fs.readdirSync(pasta).find(x => /^licen[sc]e/i.test(x));
  return `${k.replace(/^.*node_modules\//, '')} ${v.version} (${v.license})\n\n${f ? fs.readFileSync(path.join(pasta, f), 'utf8').trim() : ''}`;
}).join(`\n\n${'='.repeat(70)}\n\n`));
if (C.adsense_id) gravar('ads.txt', `google.com, ${C.adsense_id.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
// Configuração que o "wrangler deploy" usa: wrangler.jsonc mais o que está em config.json.
const nuvem = JSON.parse(fs.readFileSync(path.join(RAIZ, 'wrangler.jsonc'), 'utf8')), envio = path.join(RAIZ, '.wrangler/deploy');
Object.assign(nuvem, { main: '../../servidor/worker.js', assets: { ...nuvem.assets, directory: '../../publico' }, workers_dev: C.workers_dev, preview_urls: C.workers_dev, triggers: { crons: BANCO ? nuvem.triggers.crons : [] } });
if (BANCO) nuvem.d1_databases = [{ binding: 'DB', database_name: 'ntconcursos', database_id: BANCO }];
fs.mkdirSync(envio, { recursive: true });
fs.writeFileSync(path.join(envio, 'wrangler.json'), JSON.stringify(nuvem, null, 1));
fs.writeFileSync(path.join(envio, 'config.json'), '{ "configPath": "./wrangler.json" }\n');
console.log(`${ids.length} páginas em ${SAIDA}, ${Object.keys(datas).length} no sitemap`);
const semLink = Object.keys(KITS).filter(k => !KITS[k].url);
if (semLink.length) console.log(`Kits sem link, fora do site: ${semLink.join(', ')}`);
for (const [k, m] of [['banco_id', 'sem cadastro de contas; o progresso fica no navegador'], ['email_contato', 'aparece como "a definir" em Contato e Privacidade'], ['adsense_id', 'sem código do AdSense e sem ads.txt'], ['adsense_bloco', 'sem espaço de anúncio nas páginas']]) if (!C[k]) console.log(`PENDENTE em config.json: ${k} (${m})`);
