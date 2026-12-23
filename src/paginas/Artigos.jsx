// Lista de artigos, por assunto.
import { Moldura, Notebooks } from '../pecas/Pagina.jsx';
import { ARTIGOS, OUTRAS } from '../ferramentas.js';
import { Elo } from '../rotas.jsx';

export default function Artigos() {
  const grupos = [...new Set(Object.values(ARTIGOS).map(a => a.g))];
  return <Moldura>
    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{OUTRAS.artigos.t}</h1>
    <p className="mt-3 max-w-prose text-lg text-soft">Para continuar estudando no seu ritmo, escolher o concurso certo e não perder uma prova por causa da taxa.</p>
    {grupos.map(g => <section key={g} className="mt-10 grid gap-x-10 gap-y-2 lg:grid-cols-[1fr_3fr]"><h2 className="text-xl font-bold lg:pt-5">{g}</h2>
      <ul className="border-t border-line">{Object.entries(ARTIGOS).filter(([, a]) => a.g === g).map(([k, a]) => <li key={k}><Elo para={k} className="group block border-b border-line py-5"><h3 className="text-lg font-semibold underline-offset-4 group-hover:text-pen group-hover:underline">{a.t}</h3><p className="mt-1 max-w-prose text-soft">{a.d}</p><p className="mt-1 text-sm text-soft">{a.min} minutos de leitura</p></Elo></li>)}</ul></section>)}
    <Notebooks className="mt-12" />
  </Moldura>;
}
