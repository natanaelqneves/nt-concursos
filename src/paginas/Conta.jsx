import { useState } from 'react';
import { Abre, Area, Botao, Caixa, Excluir, Marcar, Opcoes, Texto, Titulo, Vazio } from '../pecas/base.jsx';
import { Moldura } from '../pecas/Pagina.jsx';
import { LIGADA, OBRIGATORIA, VISIVEL, acessar, conectada, esquecer, excluirConta, guardeiCodigo, outraConta, sair, sincronizar, useConta } from '../conta.js';
import { aviso, estado, inicial, trocar, useMontado } from '../estado.js';
import { copiar } from '../logica.js';
import { Elo } from '../rotas.jsx';

const Erro = ({ children }) => <p role="alert" className="mt-3 text-bad empty:hidden">{children}</p>;
// Executa um envio mostrando a espera e o erro do servidor.
function useEnvio() {
  const [erro, setErro] = useState(''), [ocupado, setOcupado] = useState(false);
  return { erro, setErro, ocupado, enviar: async fn => { setErro(''); setOcupado(true); try { await fn(); } catch (e) { setErro(e.message); } setOcupado(false); } };
}
function Acesso({ c }) {
  const [modo, setModo] = useState(c.acc?.fim ? 'entrar' : 'criar'), [ver, setVer] = useState(false), [travada, setTravada] = useState(false), { erro, ocupado, enviar } = useEnvio();
  const nova = modo !== 'entrar', off = !LIGADA;
  const submeter = e => {
    e.preventDefault();
    const f = new FormData(e.target), email = f.get('email').trim().toLowerCase();
    const outra = outraConta(email);
    setTravada(outra);
    if (!outra) enviar(() => acessar(modo, { email, senha: f.get('senha'), aceite: f.get('aceite') === 'on', codigo: f.get('codigo') }));
  };
  return <Caixa>
    {c.acc?.fim && <p className="mb-4 rounded-lg bg-tint p-3">{c.situacao || 'Sua sessão terminou.'}</p>}
    <Opcoes rotulo="O que você quer fazer" itens={[['criar', 'Criar conta'], ['entrar', 'Entrar'], ['recuperar', 'Esqueci a senha']]} valor={modo} mudar={setModo} />
    <form onSubmit={submeter} className="mt-5 grid gap-3"><fieldset disabled={off || ocupado} className="contents">
      <Texto r="E-mail" name="email" type="email" autoComplete="username" required maxLength={254} defaultValue={c.acc?.email} disabled={off} />
      {modo === 'recuperar' && <Texto r="Código de recuperação" name="codigo" autoCapitalize="characters" required disabled={off} />}
      <Texto r={`${modo === 'recuperar' ? 'Nova senha' : 'Senha'}${nova ? ', com 10 letras ou mais' : ''}`} name="senha" type={ver ? 'text' : 'password'} autoComplete={nova ? 'new-password' : 'current-password'} minLength={nova ? 10 : undefined} maxLength={200} required disabled={off} />
      <Marcar checked={ver} onChange={e => setVer(e.target.checked)}>Mostrar senha</Marcar>
      {modo === 'criar' && <Marcar name="aceite" required>Li e aceito a <Elo para="privacidade" className="text-pen underline underline-offset-4">política de privacidade</Elo></Marcar>}
      <Botao type="submit" tipo="cheio" disabled={off || ocupado}>{ocupado ? 'Aguarde...' : { criar: 'Criar conta grátis', entrar: 'Entrar', recuperar: 'Trocar senha' }[modo]}</Botao>
    </fieldset></form>
    <Erro>{erro}</Erro>
    {travada && <Erro>Este navegador ainda guarda os dados de outra conta. Entre com ela ou <button type="button" className="underline" onClick={() => { esquecer(); setTravada(false); aviso('Dados deste navegador apagados. Agora entre com a sua conta.'); }}>apague os dados deste navegador</button>.</Erro>}
  </Caixa>;
}
function Dentro({ c }) {
  const [presa, setPresa] = useState(false), saida = useEnvio(), fim = useEnvio();
  const ir = async forcar => {
    if (!forcar && !await sincronizar()) { setPresa(true); throw new Error('Não consegui salvar as últimas mudanças.'); }
    await sair(); aviso('Você saiu da conta.');
  };
  return <Caixa><Titulo className="mb-1">{c.acc.email}</Titulo><p role="status" className="text-soft">{c.situacao}</p>
    <div className="mt-4 flex flex-wrap gap-2"><Botao tipo="cheio" disabled={saida.ocupado} onClick={() => saida.enviar(sincronizar)}>Salvar agora</Botao><Botao disabled={saida.ocupado} onClick={() => saida.enviar(() => ir(false))}>Sair</Botao></div>
    <p className="mt-3 text-sm text-soft">Ao sair, seus dados saem deste navegador e continuam na conta.</p><Erro>{saida.erro}</Erro>{presa && <Excluir onClick={() => saida.enviar(() => ir(true))}>Sair sem salvar as últimas mudanças</Excluir>}
    <Abre r="Excluir conta" className="mt-4 border-t border-line pt-2"><form className="grid gap-3" onSubmit={e => { e.preventDefault(); const s = new FormData(e.target).get('senha'); fim.enviar(async () => { await excluirConta(s); aviso('Conta excluída. Os dados deste navegador continuam aqui.'); }); }}><p>Apaga a conta e tudo o que está salvo nela, sem volta. O que está neste navegador continua aqui.</p><Texto r="Sua senha" name="senha" type="password" autoComplete="current-password" required /><Botao type="submit" disabled={fim.ocupado}>Excluir para sempre</Botao><Erro>{fim.erro}</Erro></form></Abre>
  </Caixa>;
}
const Codigo = ({ codigo }) => <Caixa className="border-pen!"><Titulo>Guarde seu código de recuperação</Titulo><p>Se esquecer a senha, só este código recupera a conta. Ele aparece uma vez.</p><p id="codigo" className="my-4 rounded-xl bg-papel p-4 text-center text-xl font-bold tracking-wider text-tinta tabular-nums">{codigo}</p><div className="flex flex-wrap gap-2"><Botao onClick={async () => aviso(await copiar(codigo) ? 'Código copiado. Guarde em um lugar seguro.' : 'Não consegui copiar. Anote o código.')}>Copiar código</Botao><Botao tipo="cheio" onClick={guardeiCodigo}>Já guardei</Botao></div></Caixa>;

function Backup() {
  const [texto, setTexto] = useState(null), [msg, setMsg] = useState('');
  const gerar = async () => { const t = JSON.stringify(estado()); if (await copiar(t)) setMsg('Backup copiado. Cole em um lugar seguro, como uma nota ou e-mail para você.'); else { setTexto(t); setMsg('Selecione e copie o texto acima.'); } };
  const restaurar = () => {
    try {
      const o = JSON.parse(texto), antes = estado(), z = inicial();
      if (!o || !['ed', 'rv', 'fc', 'log', 'fav', 'ri'].every(k => Array.isArray(o[k])) || !o.nota?.rows || !o.sim?.r || !o.cr?.h || !o.d) throw new Error('inválido');
      trocar({ ...z, ...o, t: { ...z.t, ...o.t }, som: { ...z.som, ...o.som } });
      setTexto(null); setMsg('');
      aviso('Backup restaurado.', () => { trocar(antes); aviso(null); });
    } catch { setMsg('Este texto não é um backup válido. Copie de novo, do começo ao fim.'); }
  };
  return <Caixa><Titulo className="mb-1">Backup manual</Titulo><p className="text-soft">Limpar os dados do navegador apaga o que está só neste aparelho.</p><div className="mt-4 flex flex-wrap gap-2"><Botao onClick={gerar}>Copiar backup</Botao><Botao onClick={() => { setTexto(''); setMsg('A restauração troca tudo que está salvo neste navegador.'); }}>Restaurar</Botao></div>
    {texto !== null && <div className="mt-4 grid gap-3"><Area r="Texto do backup" value={texto} onChange={e => setTexto(e.target.value)} /><Botao tipo="cheio" onClick={restaurar}>Confirmar restauração</Botao></div>}<p role="status" className="mt-3 text-soft">{msg}</p></Caixa>;
}
export default function Conta() {
  const c = useConta(), montado = useMontado(), dentro = conectada(c);
  return <Moldura className="max-w-3xl!"><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{VISIVEL ? 'Minha conta' : 'Backup dos seus dados'}</h1>
    <p className="mt-3 mb-8 text-lg text-soft">{!VISIVEL ? 'Seu progresso fica salvo só neste navegador. Copie um backup para guardar ou levar para outro aparelho.' : !LIGADA ? 'Esta é a tela de conta. Neste link de teste o cadastro fica desligado: ele funciona na versão do domínio.' : dentro ? 'Seu progresso fica salvo na conta e aparece em qualquer aparelho em que você entrar.' : `Crie uma conta grátis para salvar seu progresso e continuar em outro aparelho.${OBRIGATORIA ? '' : ' Sem conta, tudo funciona e fica salvo só neste navegador.'}`}</p>
    <div className="grid gap-4">{!montado ? <Vazio>Carregando...</Vazio> : c.codigo ? <Codigo codigo={c.codigo} /> : dentro ? <Dentro c={c} /> : VISIVEL && <Acesso c={c} />}<Backup /></div></Moldura>;
}
