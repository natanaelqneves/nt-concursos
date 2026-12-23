import CONFERENCIA from '../dados/conferencia.json';
import { Area, Botao, Caixa, Marcar, Numero, Numeros, Texto, Titulo, useAgora } from '../pecas/base.jsx';
import Pagina from '../pecas/Pagina.jsx';
import { aviso, mudar, useEstado, useMontado } from '../estado.js';
import { alternarTempo, copiar, hoje, linhas, prompt, relogio, restante, tempo, textoPrompt, uid } from '../logica.js';

export default function Redacao() {
  const S = useEstado(), d = S.rd, montado = useMontado(), n = linhas(d);
  useAgora(!!d.end, 500);
  const por = (k, v) => mudar(N => { N.rd[k] = v; });
  const zerar = N => { N.rd.end = 0; N.rd.left = N.rd.l * 6e4; };
  const copiarTexto = async () => {
    if (!d.txt.trim()) return aviso('Escreva o texto antes de copiar.');
    const t = textoPrompt(prompt('corrigir').texto, S.d).replace('[ESCREVA O TEMA]', () => d.tema || '[ESCREVA O TEMA]').replace('[COLE A REDAÇÃO]', () => d.txt);
    aviso(await copiar(t) ? 'Copiado. Cole na sua IA.' : 'Não consegui copiar.');
  };
  const registrar = () => {
    const m = Math.round((d.l * 6e4 - restante(d)) / 6e4);
    if (!m) return aviso('Inicie o tempo e escreva por pelo menos 1 minuto.');
    mudar(N => { N.log.push({ id: uid(), d: hoje(), m: 'Redação', min: m, q: 0, a: 0 }); zerar(N); }, `${tempo(m)} de redação no registro.`);
  };
  return <Pagina id="redacao" intro="Escreva no tempo da prova, acompanhe o número de linhas e confira o texto antes de pedir correção.">
    <Caixa>
      <Texto r="Tema" value={d.tema} maxLength={300} onChange={e => por('tema', e.target.value)} />
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4"><Numero r="Tempo (min)" min={1} max={300} valor={d.l} mudar={v => mudar(N => { N.rd.l = v; zerar(N); })} /><Numero r="Mínimo de linhas" min={1} max={200} valor={d.min} mudar={v => por('min', v)} /><Numero r="Máximo de linhas" min={1} max={200} valor={d.max} mudar={v => por('max', v)} /><Numero r="Letras por linha" min={30} max={120} valor={d.c} mudar={v => por('c', v)} /></div>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4"><Numeros itens={[[relogio(montado ? restante(d) : d.left, true), 'tempo restante'], [n, n > d.max ? `linhas, passou de ${d.max}` : n < d.min ? `linhas, mínimo ${d.min}` : `linhas, máximo ${d.max}`]]} /><Botao tipo="cheio" onClick={() => mudar(N => alternarTempo(N.rd))}>{d.end ? 'Pausar tempo' : d.left < d.l * 6e4 ? 'Continuar tempo' : 'Iniciar tempo'}</Botao></div>
    </Caixa>
    <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
      <Caixa><Area r="Seu texto" spellCheck={false} value={d.txt} onChange={e => por('txt', e.target.value)} className="[&_textarea]:min-h-96 [&_textarea]:leading-loose" /><p className="mt-3 text-sm text-soft">A contagem é estimada. Para ajustar, conte as letras de uma linha sua escrita à mão e troque o valor em Letras por linha.</p></Caixa>
      <Caixa><Titulo>Conferência ({CONFERENCIA.filter((_, i) => d.ck[i]).length} de {CONFERENCIA.length})</Titulo>{CONFERENCIA.map((t, i) => <Marcar key={t} checked={!!d.ck[i]} onChange={e => mudar(N => { N.rd.ck[i] = e.target.checked; })}>{t}</Marcar>)}
        <div className="mt-4 grid gap-2"><Botao tipo="cheio" onClick={copiarTexto}>Copiar com prompt de correção</Botao><Botao onClick={registrar}>Salvar tempo no registro</Botao><Botao onClick={() => mudar(N => { Object.assign(N.rd, { tema: '', txt: '', ck: {} }); zerar(N); }, 'Texto limpo.')}>Novo texto</Botao></div></Caixa>
    </div>
  </Pagina>;
}
