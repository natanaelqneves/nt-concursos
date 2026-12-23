// Páginas institucionais.
import { EMAIL, SPOTIFY, TESTE } from '../config.js';
import { LIGADA as API } from '../conta.js';
import { Moldura } from '../pecas/Pagina.jsx';
import { estiloBotao } from '../pecas/base.jsx';
import { OUTRAS } from '../ferramentas.js';
import { Elo } from '../rotas.jsx';

const ATUALIZADA = '23/12/2026', LIGADA = API || TESTE;
const Email = () => EMAIL ? <a href={`mailto:${EMAIL}`}>{EMAIL}</a> : <mark className="bg-transparent text-mk">[e-mail de contato a definir]</mark>;
const Texto = ({ id, children }) => <Moldura><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{OUTRAS[id].t}</h1><div className="mt-6 max-w-prose [&_a]:text-pen [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_li]:mb-2 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5">{children}</div></Moldura>;

export const sobre = () => <Texto id="sobre">
    <p>O NT Concursos reúne ferramentas grátis para quem estuda para concursos públicos: simulado, revisões, flashcards, caderno de erros, treino de redação, prompts de IA, checklist do edital, cronograma, pomodoro com som, calculadora de nota e registro de estudos.</p>
    <h2>Para quem é</h2>
    <p>Para quem estuda por conta própria, trabalha durante o dia ou não pode pagar várias plataformas. As ferramentas funcionam no celular, sem cadastro obrigatório, e os dados que você preenche ficam no seu navegador.</p>
    <h2>Somos independentes</h2>
    <p>O NT Concursos é um projeto brasileiro independente. O site não é banca examinadora nem órgão público e não representa nenhum deles. Para inscrição, datas e regras, vale sempre o edital oficial.</p>
    <h2>Como o conteúdo é feito</h2>
    <p>Os textos e as ferramentas são criados com ajuda de inteligência artificial e podem conter erros. Por isso, seguimos algumas regras:</p>
    <ul><li>leis, prazos e números trazem o link da fonte, de preferência oficial;</li><li>cada artigo mostra a data em que as fontes foram conferidas;</li><li>os relatos de aprovados vêm de reportagens e depoimentos públicos, com link;</li><li>exemplos criados para explicar uma conta ou uma regra são apresentados como exemplos;</li><li>quando não encontramos uma informação confiável, dizemos isso no texto.</li></ul>
    <h2>Encontrou um erro?</h2>
    <p>Avise pela <Elo para="contato">página de contato</Elo>, com o endereço da página e o trecho. Se o erro se confirmar na fonte, o texto é corrigido.</p>
    <h2>Como o site se mantém</h2>
    <p>O uso é grátis. O site pode exibir anúncios e links de afiliados, sempre identificados. Uma compra por link de afiliado pode gerar comissão para o site, sem custo extra para você. Isso não muda o conteúdo dos artigos, e os links de produtos ficam na página de materiais.</p>
    <h2>Direitos</h2>
    <p>Textos, ferramentas, apostilas e planilhas são do NT Concursos. Marcas citadas, como as de bancas, lojas e aplicativos de IA, pertencem aos seus donos e aparecem só para identificação.</p>
    {!TESTE && <p>A letra Onest, os ícones Lucide e as bibliotecas do site têm <a href="/licencas.txt">licenças abertas</a>.</p>}
    <p>Viu algo que usa material seu sem permissão? Avise pela <Elo para="contato">página de contato</Elo>.</p>
  </Texto>;
export const contato = () => <Texto id="contato">
    <p>Escreva para <Email />.</p>
    <p>Use este canal para avisar sobre erros, sugerir ferramentas ou tratar dos seus dados pessoais. Informe a página e, se possível, o que apareceu na tela.</p>
    <p>Não envie senhas, CPF nem documentos.</p>
  </Texto>;
export const privacidade = () => <Texto id="privacidade">
    <p>Última atualização: {ATUALIZADA}.</p>
    <h2>O que você preenche nas ferramentas</h2>
    <p>Cargo, matérias, perfil, revisões, cartões, notas, textos e registros ficam guardados no seu navegador.{LIGADA ? ' Sem conta, o site não recebe essas informações.' : ' O site não tem cadastro e não recebe essas informações.'} Para apagar tudo, limpe os dados deste site nas configurações do navegador.</p>
    {LIGADA && <><h2>Se você criar uma conta</h2>
    <p>Guardamos seu e-mail, a data do cadastro e do aceite desta política e uma cópia do que você preenche nas ferramentas. Usamos esses dados só para manter a conta e mostrar seu progresso em outros aparelhos. Não vendemos esses dados nem os usamos para anúncios.</p>
    <p>A senha não é enviada nem guardada: o navegador gera um código a partir dela, e só esse código, protegido de novo no servidor, fica registrado. Os dados ficam em um banco da Cloudflare, que processa as informações para nós e pode mantê-las em servidores fora do Brasil.</p>
    <p>Usamos um cookie necessário para manter você conectado por até 30 dias. Para evitar invasões, contamos tentativas de acesso com códigos derivados do e-mail e do endereço IP, apagados em cerca de um dia depois de vencerem.</p>
    <p>Os dados ficam guardados enquanto a conta existir. Você pode excluir tudo na página <Elo para="conta">Minha conta</Elo>. Cópias técnicas de segurança da Cloudflare podem levar até 30 dias para expirar.</p>
    </>}<h2>Dados técnicos</h2>
    <p>Como em qualquer site, o servidor de hospedagem pode registrar endereço IP, navegador, data e página acessada, por segurança e funcionamento.</p>
    <h2>Anúncios e cookies</h2>
    <p>Este site pode exibir anúncios do Google AdSense. Quando isso acontece:</p>
    <ul><li>fornecedores terceiros, incluindo o Google, usam cookies para exibir anúncios com base nas suas visitas anteriores a este e a outros sites;</li><li>o Google e seus parceiros usam cookies de publicidade para exibir anúncios com base nas visitas a este e a outros sites da internet;</li><li>terceiros podem gravar e ler cookies no seu navegador e usar web beacons e endereço IP para exibir e medir anúncios.</li></ul>
    <p>Você pode desativar a personalização nas <a href="https://adssettings.google.com/">Configurações de anúncios do Google</a> e conhecer opções de outros fornecedores em <a href="https://www.aboutads.info/">aboutads.info</a>. Veja também <a href="https://policies.google.com/technologies/partner-sites?hl=pt-BR">como o Google usa dados de sites parceiros</a>.</p>
    {SPOTIFY && <><h2>Músicas do Spotify</h2>
    <p>O player do Spotify só é carregado quando você toca no botão. A partir daí, o Spotify recebe dados do seu acesso, como endereço IP e cookies, conforme a política dele.</p>
    </>}<h2>Links externos e afiliados</h2>
    <p>Lojas, cursos e ferramentas de IA abertos a partir daqui têm políticas próprias. Links de afiliados podem usar cookies da loja para identificar que a visita veio deste site.</p>
    <h2>Seus direitos</h2>
    <p>A Lei Geral de Proteção de Dados (Lei 13.709/2018) garante, entre outros, os direitos de confirmar o tratamento, acessar, corrigir e pedir a exclusão de dados pessoais. Para isso, escreva para <Email />.</p>
    <h2>Mudanças</h2>
    <p>Esta página será atualizada quando o site passar a usar dados de outra forma.</p>
  </Texto>;
export const NaoEncontrada = () => <Moldura><h1 className="text-3xl font-bold">Página não encontrada</h1><p className="mt-3 mb-6 text-soft">O endereço mudou ou não existe mais.</p><Elo para="inicio" className={estiloBotao.cheio}>Voltar ao início</Elo></Moldura>;
