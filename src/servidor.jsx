// Usado por montar.js para gravar cada página já pronta em HTML.
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import Casca from './pecas/Casca.jsx';
import { caminho, carregar } from './rotas.jsx';
export { ARTIGOS, GRUPOS, OUTRAS, PAGINAS, pagina, titulo } from './ferramentas.js';
export { caminho };
export async function desenhar(id) {
  await carregar(id);
  return renderToString(<StaticRouter location={caminho(id)}><Casca /></StaticRouter>);
}
