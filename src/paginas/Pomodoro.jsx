import { Botao, Caixa, Numero, Titulo } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import Mostrador from '../pecas/Mostrador.jsx';
import { ComPomodoro, Faixas, SomDoFoco } from '../pecas/Player.jsx';
import { useEstado } from '../estado.js';
import { PRESETS, ajustar, escolher, pular, zerar } from '../pomodoro.js';

export default function Pomodoro() {
  const { t } = useEstado();
  return <Pagina id="pomodoro" intro="Estude um bloco de cada vez. Cada foco completo entra sozinho no seu registro.">
    <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
      <Caixa><Mostrador /><div className="mt-4 flex justify-center gap-2"><Botao onClick={pular}>Pular</Botao><Botao onClick={zerar}>Zerar</Botao></div><SomDoFoco />
        <div className="mt-6 border-t border-line pt-5"><div role="group" aria-label="Tempos prontos" className="flex flex-wrap gap-2">{PRESETS.map(p => <Botao key={p[0]} aria-pressed={p.join() === t.cfg.join()} className="aria-pressed:border-pen aria-pressed:bg-tint aria-pressed:text-pen" onClick={() => escolher(p)}>{p[0]} / {p[1]}</Botao>)}</div>
          <div className="mt-4 grid grid-cols-3 items-end gap-3">{[['Foco (min)', 180], ['Pausa (min)', 60], ['Pausa longa', 90]].map(([r, max], i) => <Numero key={r} r={r} min={1} max={max} valor={t.cfg[i]} mudar={v => ajustar(i, v)} />)}</div>
          <p className="mt-4 text-sm text-soft">A pausa longa vem depois de 4 focos. Você pode navegar pelo site com o relógio ligado. Deixe a tela ligada para ouvir o aviso.</p></div></Caixa>
      <Caixa><Titulo>Som durante o foco</Titulo><div className="mb-4"><ComPomodoro /></div><Faixas /></Caixa>
    </div>
  </Pagina>;
}
