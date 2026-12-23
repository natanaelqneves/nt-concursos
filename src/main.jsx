import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './estilo.css';
import { TESTE } from './config.js';
import Casca from './pecas/Casca.jsx';
import { carregar } from './rotas.jsx';

const raiz = document.getElementById('raiz');
if (TESTE) createRoot(raiz).render(<Casca />);
else {
  // A página já vem pronta no HTML; antes de ligar os botões, baixa só o código dela.
  const id = raiz.dataset.pagina;
  carregar(id).finally(() => hydrateRoot(raiz, <BrowserRouter><Casca /></BrowserRouter>));
}
