export interface ListTemplate {
  id: string;
  name: string;
  icon: string;
  tasks: { text: string; category?: string }[];
}

export const listTemplates: ListTemplate[] = [
  {
    id: 'daily_tasks',
    name: 'Tarefas Diárias',
    icon: '☀️',
    tasks: [
      { text: 'Verificar e-mails e mensagens', category: 'Comunicação' },
      { text: 'Planejar as 3 principais prioridades do dia', category: 'Planejamento' },
      { text: 'Fazer uma pausa para o almoço', category: 'Pessoal' },
      { text: 'Revisar o progresso do dia', category: 'Revisão' },
      { text: 'Preparar para o dia seguinte', category: 'Planejamento' },
    ],
  },
  {
    id: 'shopping_list',
    name: 'Lista de Compras',
    icon: '🛒',
    tasks: [
      { text: 'Frutas e vegetais', category: 'Hortifruti' },
      { text: 'Pães e laticínios', category: 'Padaria & Laticínios' },
      { text: 'Carnes e frios', category: 'Açougue' },
      { text: 'Produtos de limpeza', category: 'Limpeza' },
      { text: 'Itens de higiene pessoal', category: 'Higiene' },
    ],
  },
  {
    id: 'study_plan',
    name: 'Plano de Estudos',
    icon: '📚',
    tasks: [
      { text: 'Revisar anotações da aula anterior', category: 'Revisão' },
      { text: 'Ler o capítulo 5 do livro de referência', category: 'Leitura' },
      { text: 'Resolver a lista de exercícios', category: 'Prática' },
      { text: 'Fazer um resumo dos tópicos estudados', category: 'Revisão' },
      { text: 'Preparar flashcards para memorização', category: 'Prática' },
    ],
  },
  {
    id: 'workout_routine',
    name: 'Rotina de Treino',
    icon: '💪',
    tasks: [
      { text: 'Aquecimento: 10 minutos de cardio leve', category: 'Aquecimento' },
      { text: 'Agachamento: 3 séries de 12 repetições', category: 'Pernas' },
      { text: 'Supino: 3 séries de 10 repetições', category: 'Peito' },
      { text: 'Remada: 3 séries de 10 repetições', category: 'Costas' },
      { text: 'Alongamento final', category: 'Relaxamento' },
    ],
  },
  {
    id: 'meeting_agenda',
    name: 'Pauta da Reunião',
    icon: '👥',
    tasks: [
      { text: 'Abertura e boas-vindas', category: 'Introdução' },
      { text: 'Revisão dos resultados do último trimestre', category: 'Análise' },
      { text: 'Discussão sobre o novo projeto X', category: 'Projetos' },
      { text: 'Brainstorm de ideias para o próximo trimestre', category: 'Planejamento' },
      { text: 'Definição dos próximos passos e responsáveis', category: 'Ações' },
    ],
  },
  {
    id: 'trip_planning',
    name: 'Planejamento de Viagem',
    icon: '✈️',
    tasks: [
      { text: 'Comprar passagens aéreas', category: 'Transporte' },
      { text: 'Reservar acomodação', category: 'Hospedagem' },
      { text: 'Montar roteiro de passeios', category: 'Roteiro' },
      { text: 'Verificar documentação necessária', category: 'Documentos' },
      { text: 'Fazer as malas', category: 'Bagagem' },
    ],
  },
  {
    id: 'book_watchlist',
    name: 'Livros para Ler',
    icon: '📖',
    tasks: [
      { text: 'Duna - Frank Herbert', category: 'Ficção Científica' },
      { text: 'O Guia do Mochileiro das Galáxias - Douglas Adams', category: 'Comédia' },
      { text: 'China, socialismo do século XXI - Elias Jabbour', category: 'Não-Ficção' },
      { text: 'Cem Anos de Solidão - Gabriel García Márquez', category: 'Realismo Mágico' },
      { text: 'O Senhor dos Anéis - J.R.R. Tolkien', category: 'Fantasia' },
    ],
  },
  {
    id: 'home_chores',
    name: 'Tarefas de Casa',
    icon: '🏠',
    tasks: [
      { text: 'Lavar a louça', category: 'Cozinha' },
      { text: 'Limpar o chão da cozinha', category: 'Cozinha' },
      { text: 'Trocar a roupa de cama', category: 'Quartos' },
      { text: 'Lavar roupas', category: 'Lavanderia' },
      { text: 'Tirar o lixo', category: 'Geral' },
    ],
  },
];