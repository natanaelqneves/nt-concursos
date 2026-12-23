import { Caixa, Titulo } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import Mostrador from '../pecas/Mostrador.jsx';
import { BotaoTocar, ComPomodoro, Faixas, Spotify, Volume } from '../pecas/Player.jsx';
import { SPOTIFY, TESTE } from '../config.js';

export default function Som() {
  return <Pagina id="som" intro="Escolha um som e continue navegando: ele não para quando você troca de página.">
    <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
      <Caixa><div className="mb-5 flex items-center gap-4"><BotaoTocar className="size-14" /><div className="flex-1"><Volume /></div></div><Faixas /><p className="mt-4 text-sm text-soft">As músicas tocam em sequência e gastam cerca de 3 MB cada. Chuva, ondas e ruído são gerados no seu aparelho e não gastam internet.</p></Caixa>
      <Caixa><Titulo>Junto com o pomodoro</Titulo><Mostrador /><div className="mt-4"><ComPomodoro /></div></Caixa>
    </div>
    {(SPOTIFY || TESTE) && <Caixa><Titulo>Lo-fi do NT Concursos</Titulo><Spotify /></Caixa>}
  </Pagina>;
}
