# Colocar o NT Concursos no ar

Sem comandos: tudo pelo navegador, no GitHub e na Cloudflare. Os nomes dos botões foram conferidos na documentação da Cloudflare em 23/12/2026 e podem mudar. Alguns podem aparecer em português.

## 1. Repositório no GitHub
1. Crie um repositório **privado** e vazio.
2. Envie os arquivos **já descompactados**. O `package.json` precisa ficar na primeira tela do repositório, e não dentro de outra pasta nem dentro do zip.
   - No computador: abra o repositório, toque em "uploading an existing file" e arraste tudo o que está dentro da pasta `ntconcursos`. Confira se os arquivos que começam com ponto (`.gitignore` e `.node-version`) foram juntos.
   - No celular é difícil enviar pastas pelo site do GitHub. Prefira um computador ou peça ajuda para enviar.

## 2. Primeira publicação
1. Na Cloudflare, abra **Workers & Pages**, **Create application**, **GitHub** e escolha o repositório.
2. Preencha:
   - nome do projeto: `ntconcursos` (tem de ser igual ao do arquivo `wrangler.jsonc`)
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
3. Toque em **Save and Deploy**. No fim aparece um endereço terminado em `.workers.dev`. É um teste: o domínio ainda não muda.

Daqui em diante, cada mudança salva no repositório publica o site de novo.

## 3. E-mail de contato
No GitHub, abra `config.json`, toque no lápis, escreva o e-mail público em `email_contato` e salve. Faça isto antes de ligar o domínio: sem ele, as páginas Contato e Privacidade mostram "[e-mail de contato a definir]".

## 4. Contas grátis
Sem este passo o site funciona, mas sem cadastro: o progresso fica só no navegador da pessoa. Siga nesta ordem.
1. Em **Workers & Pages**, `ntconcursos`, **Settings**, **Variables and Secrets**, toque em **Add**. Tipo **Secret**, nome `PEPPER`, valor: uma senha aleatória de 64 letras e números, criada em um gerador de senhas. Toque em **Deploy**.
   Guarde esse valor em lugar seguro. Se ele mudar ou se perder, ninguém mais entra nas contas já criadas.
2. Na página **D1 SQL database**, toque em **Create Database** e dê o nome `ntconcursos`.
3. Copie o ID do banco (**Database ID**) e cole em `banco_id`, no `config.json` do GitHub. As tabelas são criadas sozinhas.
4. Quando terminar de publicar, crie uma conta de teste no site e depois exclua.

Se a publicação falhar com aviso de permissão no D1: **My Profile**, **API Tokens**, edite o token usado pela publicação e acrescente **D1, Edit**.

## 5. Ligar o domínio (é aqui que o site antigo sai do ar)
1. Se o domínio ainda não está na Cloudflare, adicione `ntconcursos.com.br` nela. Antes de continuar, confira se todos os registros DNS vieram, principalmente os de e-mail (MX). Depois, no Registro.br, troque os servidores DNS pelos dois que a Cloudflare mostrar e espere o domínio ficar ativo.
2. Em **Workers & Pages**, `ntconcursos`, **Settings**, **Domains & Routes**, **Add**, **Custom Domain**, escreva `ntconcursos.com.br`. Se a Cloudflare avisar que já existe um registro, anote o valor antigo e apague só o registro do site (A, AAAA ou CNAME de `ntconcursos.com.br`), nunca os de e-mail.
3. Para `www.ntconcursos.com.br`, crie nas regras de redirecionamento da Cloudflare uma que leve do www para o endereço sem www.
4. No `config.json`, mude `workers_dev` para `false`, sem aspas. Isso fecha o endereço `.workers.dev`.

## 6. Google
1. No Search Console, adicione o domínio e envie `https://ntconcursos.com.br/sitemap.xml`.
2. Com a conta do AdSense, preencha `adsense_id` e `adsense_bloco` no `config.json` e peça a análise. O `ads.txt` é criado sozinho.

## Para não se expor
O site e estes arquivos não trazem nome nem e-mail de pessoa. O que ainda pode mostrar quem é o dono fica fora deles:
- **GitHub**: cada envio registra o nome e o e-mail da conta. Mantenha o repositório privado e, em Settings, Emails, marque a opção de manter o e-mail privado.
- **Endereço `.workers.dev`**: inclui o nome escolhido na conta da Cloudflare. Confira se não é o seu e feche o endereço no passo 5.
- **Registro.br**: a consulta pública do domínio pode mostrar o nome do titular.
- **E-mail de contato**: use um só do site. Se ele encaminha para o seu e-mail, responda pelo endereço do site.
