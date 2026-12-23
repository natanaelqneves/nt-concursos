# Site NT Concursos

Feito em React 19, Vite, Tailwind CSS 4, Radix (janelas acessíveis) e Motion (transições).

Para colocar no ar, siga o [PUBLICAR.md](PUBLICAR.md).

## Comandos
Só para quem for mexer no código em um computador. Precisa do Node 22.12 ou mais novo.
- `npm ci`: instala.
- `npm run build`: gera em `publico/` o site do domínio, com uma página HTML pronta por endereço, `sitemap.xml`, `robots.txt` e `ads.txt`.
- `npm run teste`: gera `teste/index.html`, versão de arquivo único e sem conta. As pastas `apostilas/` e `planilhas/` vão ao lado.
- `npx vite`: abre para edição.
- `npm run publicar`: monta e envia para a Cloudflare deste computador (antes, `npx wrangler login`).

## Onde mudar
- `config.json`:
  - `endereco`: endereço do site.
  - `email_contato`: e-mail público, usado em Contato e Privacidade.
  - `banco_id`: ID do banco D1. Vazio, o site sai sem cadastro de contas.
  - `workers_dev`: `true` deixa o endereço de teste da Cloudflare aberto; mudar para `false` depois de ligar o domínio.
  - `adsense_id` (`ca-pub-` e 16 números) e `adsense_bloco` (só números).
  - `conta`: `opcional`, `obrigatoria` ou `desligada`.
  - `spotify`: link da playlist.
- Artigos: um texto em `src/artigos/` e uma entrada em `src/dados/artigos.json` (`t` título, `d` descrição, `g` assunto, `data`, `min` de leitura, `usar` ferramentas, `leia` outros artigos). Ao conferir de novo um texto, acrescentar `"revisado": "AAAA-MM-DD"`.
- `src/ferramentas.js`: páginas, menu, temas e notebooks do carrossel. Foto de notebook: arquivo em `publico-fixo/notebooks/` e caminho no campo `foto` (usar `arquivo()` de `config.js`).
- `src/dados/mais.json`: exemplo resolvido (`t` título, `p` parágrafos) e perguntas frequentes (`f`) de cada ferramenta.
- Notebooks afiliados: aparecem só em Materiais. O código do AdSense não entra em Contato, Privacidade, Backup nem na página de erro (`montar.js`).
- `src/dados/`: prompts, guias, estudos com fontes, perfis, planilhas e materiais (para ativar um afiliado, acrescentar `url` e `loja`).
- Identidade: `src/marca/icone.svg` ou `icone.png` (só um; quadrado, fundo transparente ou verde) aparece no topo e na aba do navegador. Em `publico-fixo/marca/`: `icone-180.png` (atalho do celular) e `compartilhar.png` (1200x630, WhatsApp e redes). Trocar os arquivos e montar de novo.
- Cor padrão: verde escuro da marca, #0b6e4f; destaques em #5fd3a6 (`:root` em `src/estilo.css`).
- Kits por perfil: `src/dados/kits.json`. Colar o link em `url` e a loja em `loja`; ajustar `itens` ao que o kit tem. Sem link, o kit não aparece no domínio.
- Músicas: MP3 em `publico-fixo/musicas/` (até 25 MB cada) e uma linha em `src/dados/musicas.json`: `[{ "n": "Nome", "arquivo": "nome.mp3" }]`.
- `src/pecas/`: componentes. `src/paginas/`: uma por página. `src/estilo.css`: cores dos temas.

## Bom saber
- `servidor/worker.js` é o cadastro de contas; as tabelas estão em `servidor/esquema.sql` e são criadas sozinhas.
- `lastmod.json` guarda as datas do sitemap. Quem montar no computador deve enviar esse arquivo junto.
- O plano grátis da Cloudflare guarda cópias do banco por 7 dias; o pago, por 30.
- Revisar o artigo `limite-de-idade` quando sair a lei do limite único para PM e Bombeiros.
