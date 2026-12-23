// Mapa do site: cada item vira uma página, um item de menu e um cartão.
import { BookOpen, Calculator, CalendarDays, ChartColumn, ChartLine, ClipboardCheck, Headphones, Layers, ListChecks, MessageSquareText, NotebookPen, PenLine, RotateCw, Sheet, ShoppingBag, Shuffle, Timer, UserRound } from 'lucide-react';
import ARTIGOS from './dados/artigos.json';
import PROMPTS from './dados/prompts.json';
import PLANILHAS from './dados/planilhas.json';
import { cartoesHoje, errosHoje, minutosHoje, pct, plural, revHoje, tempo } from './logica.js';

const pendentes = (n, vazio) => n ? [`${n} para hoje`, true] : [vazio];

// i ícone, n nome curto, t título da página, d descrição para o Google, s situação mostrada no cartão.
export const PAGINAS = {
  simulado: { i: ClipboardCheck, n: 'Simulado', t: 'Cartão-resposta de simulado', d: 'Marque as respostas, cronometre e corrija o simulado com desconto por erro.', s: () => ['Marque, cronometre e corrija'] },
  revisoes: { i: RotateCw, n: 'Revisões', t: 'Controle de revisões espaçadas', d: 'Anote o que estudou e saiba o que revisar hoje, em 1, 7 e 30 dias ou no intervalo que preferir.', s: S => pendentes(revHoje(S).length, 'Avisa o que revisar hoje') },
  flashcards: { i: Layers, n: 'Flashcards', t: 'Flashcards para concursos', d: 'Crie cartões de pergunta e resposta e revise com repetição espaçada.', s: S => pendentes(cartoesHoje(S).length, 'Memorize com cartões') },
  erros: { i: NotebookPen, n: 'Caderno de erros', t: 'Caderno de erros para concursos', d: 'Anote as questões que errou, descubra o motivo e refaça na data certa.', s: S => pendentes(errosHoje(S).length, 'Entenda e refaça o que errou') },
  mistura: { i: Shuffle, n: 'Treino misturado', t: 'Treino misturado de questões', d: 'Sorteie assuntos já estudados e treine alternando matérias.', s: () => ['Alterne assuntos já estudados'] },
  redacao: { i: PenLine, n: 'Redação', t: 'Treino de redação para concursos', d: 'Cronômetro, contador de linhas e lista de conferência para treinar redação.', s: () => ['Tempo, linhas e conferência'] },
  prompts: { i: MessageSquareText, n: 'Prompts', t: 'Prompts de estudo para concursos', d: 'Prompts prontos para planejar, entender, memorizar, fazer questões e treinar redação com IA.', s: () => [`${PROMPTS.length} prontos para copiar`] },
  perfil: { i: UserRound, n: 'Meu perfil', t: 'Tipos de concurseiro: qual é o seu?', d: 'Áudio, vídeo, PDF, livro, tecnológico ou escritor: veja por onde começar e quais ferramentas usar.', s: S => [S.pf.length ? 'Veja suas recomendações' : 'Descubra por onde começar'] },
  edital: { i: ListChecks, n: 'Edital', t: 'Checklist do edital', d: 'Cole os assuntos do edital e marque teoria, questões e revisão de cada um.', s: S => S.ed.length ? [`${pct(S.ed)}% concluído`, true] : ['Marque o que já estudou'] },
  cronograma: { i: CalendarDays, n: 'Cronograma', t: 'Cronograma de estudos semanal', d: 'Monte um cronograma com suas horas livres, o peso no edital e a dificuldade de cada matéria.', s: () => ['Divide suas horas por matéria'] },
  pomodoro: { i: Timer, n: 'Pomodoro', t: 'Relógio pomodoro para estudar', d: 'Pomodoro online com tempos ajustáveis, aviso sonoro, som de fundo e registro do tempo de estudo.', s: () => ['Foco e pausa com aviso'] },
  som: { i: Headphones, n: 'Som para foco', t: 'Som de fundo para estudar', d: 'Chuva, ondas, ruído marrom e lo-fi para estudar, ligados ao relógio pomodoro.', s: () => ['Toca enquanto você navega'] },
  painel: { i: ChartLine, n: 'Painel', t: 'Painel de desempenho nos estudos', d: 'Veja seus acertos por semana e por matéria e a que precisa de mais atenção.', s: () => ['Veja sua matéria mais fraca'] },
  registro: { i: ChartColumn, n: 'Registro', t: 'Registro de horas de estudo', d: 'Anote horas, questões e acertos e veja o gráfico dos últimos 7 dias.', s: S => { const n = minutosHoje(S); return n ? [`${tempo(n)} hoje`, true] : ['Horas e questões por dia']; } },
  nota: { i: Calculator, n: 'Nota', t: 'Calculadora de nota de concurso', d: 'Calcule sua nota com peso por matéria e desconto por erro e compare com o mínimo.', s: () => ['Com peso e desconto por erro'] },
  apostilas: { i: BookOpen, n: 'Apostilas', t: 'Apostilas grátis para concursos', d: 'Apostilas de base de português, matemática e raciocínio lógico.', s: () => ['Português, matemática e lógica'] },
  planilhas: { i: Sheet, n: 'Planilhas', t: 'Planilhas de estudo em Excel', d: 'Planilhas grátis para organizar os estudos para concursos.', s: () => [plural(PLANILHAS.length, 'planilha grátis', 'planilhas grátis')] },
  materiais: { i: ShoppingBag, n: 'Materiais', t: 'Materiais de apoio para concurseiros', d: 'O que observar ao escolher notebook, tablet, cadernos, cursinhos e outros itens de estudo.', s: () => ['Notebook, tablet, cursinhos'] },
};
export const GRUPOS = [
  ['Praticar', ['simulado', 'revisoes', 'flashcards', 'erros', 'mistura', 'redacao', 'prompts']],
  ['Planejar', ['perfil', 'edital', 'cronograma', 'pomodoro', 'som']],
  ['Acompanhar', ['painel', 'registro', 'nota']],
  ['Baixar e comprar', ['apostilas', 'planilhas', 'materiais']],
];
export const TOTAL = GRUPOS.slice(0, 3).reduce((a, g) => a + g[1].length, 0);
// As três com maior evidência na análise dos estudos.
export const TOPO = [
  ['simulado', '222 estudos', 'Com 48.478 alunos no total, fazer testes durante o curso melhorou o aprendizado (efeito médio).'],
  ['revisoes', '29 estudos', 'Lembrar em dias diferentes funcionou melhor do que concentrar tudo de uma vez.'],
  ['flashcards', '2 em 1', 'Junta teste de memória e revisão espaçada, em poucos minutos por dia.'],
];
export const RESSALVA = 'Os estudos avaliaram as técnicas, principalmente com estudantes, e não este site nem candidatos de concurso. Resultados variam de pessoa para pessoa.';
// Páginas sem item no menu de ferramentas.
export const OUTRAS = {
  inicio: { t: 'NT Concursos: ferramentas grátis para estudar para concursos', d: `Simulado, revisões, flashcards, cronograma, pomodoro com som e mais. ${TOTAL} ferramentas grátis para concurseiros.` },
  estudar: { t: 'Área de estudo', d: 'Veja o que revisar hoje e abra todas as ferramentas de estudo.' },
  artigos: { t: 'Artigos para concurseiros', d: 'Textos para continuar estudando, escolher o concurso, conferir o limite de idade e pedir a isenção da taxa de inscrição.' },
  conta: { t: 'Minha conta', d: 'Crie uma conta grátis para salvar seu progresso de estudos.', fora: true },
  sobre: { t: 'Sobre o NT Concursos', d: 'O que é o NT Concursos, como o conteúdo é feito e como o site se mantém.' },
  contato: { t: 'Contato', d: 'Fale com o NT Concursos.' },
  privacidade: { t: 'Política de privacidade', d: 'Quais dados o NT Concursos usa, cookies, anúncios e como exercer seus direitos.' },
  404: { t: 'Página não encontrada', d: 'Esta página não existe.', fora: true },
};
// Cada artigo é um texto em src/artigos/ e uma entrada em src/dados/artigos.json.
export { ARTIGOS };
export const pagina = id => PAGINAS[id] || OUTRAS[id] || ARTIGOS[id];
export const titulo = id => id === 'inicio' ? OUTRAS.inicio.t : id === 'sobre' ? OUTRAS.sobre.t : `${(pagina(id) || OUTRAS[404]).t} | NT Concursos`;
export const TEMAS = [['escuro', 'Verde escuro', '#08110e', '#0b6e4f'], ['verde', 'Verde claro', '#ffffff', '#0b6e4f'], ['noite', 'Roxo escuro', '#0a0a10', '#7a48ee'], ['azul', 'Azul', '#ffffff', '#1554a8'], ['vinho', 'Vinho', '#ffffff', '#8e1f3c'], ['sepia', 'Sépia', '#f6eedd', '#74450f'], ['contraste', 'Alto contraste', '#000000', '#ffe100']];
export const NOTEBOOKS = ['2MZYnpK', '31YseVy', '1N6duPZ', '2Xz9quf', '2P9sHSA'].map((c, i) => ({ n: `Notebook ${i + 1}`, foto: '', url: `https://meli.la/${c}` }));
export const APOSTILAS = [['portugues', 'Português'], ['matematica', 'Matemática'], ['raciocinio-logico', 'Raciocínio lógico']].map(([f, n]) => ({ n, capa: `apostilas/capa-${f}.webp`, url: `apostilas/nt-concursos-apostila-${f}.pdf` }));
