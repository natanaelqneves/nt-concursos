import fs from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Sem o banco da Cloudflare, o site sai sem cadastro e o resto funciona igual.
const config = JSON.parse(fs.readFileSync(new URL('config.json', import.meta.url), 'utf8'));
if (!(process.env.BANCO_ID || config.banco_id)) config.conta = 'desligada';
// "npx vite build --mode teste" gera um arquivo único para o link de teste; "node montar.js" gera o site do domínio.
export default defineConfig(({ mode }) => {
  const teste = mode === 'teste';
  return {
    plugins: [react(), tailwind(), teste && viteSingleFile()],
    define: { __TESTE__: teste, __CONFIG__: JSON.stringify(teste ? { ...config, conta: '', adsense_id: '', adsense_bloco: '' } : config) },
    publicDir: teste ? false : 'publico-fixo',
    build: { outDir: teste ? 'teste' : 'publico', manifest: !teste, assetsInlineLimit: teste ? 1e8 : 0 },
    ssr: { noExternal: true },
  };
});
