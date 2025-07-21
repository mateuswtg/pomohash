export interface ListTemplate {
  id: string;
  name: string;
  icon: string;
  tasks: string[];
}

export const listTemplates: ListTemplate[] = [
  {
    id: 'daily_tasks',
    name: 'Tarefas Diárias',
    icon: '☀️',
    tasks: [
      'Verificar e-mails e mensagens',
      'Planejar as 3 principais prioridades do dia',
      'Fazer uma pausa para o almoço',
      'Revisar o progresso do dia',
      'Preparar para o dia seguinte',
    ],
  },
  {
    id: 'shopping_list',
    name: 'Lista de Compras',
    icon: '🛒',
    tasks: [
      'Frutas e vegetais',
      'Pães e laticínios',
      'Carnes e frios',
      'Produtos de limpeza',
      'Itens de higiene pessoal',
    ],
  },
  {
    id: 'study_plan',
    name: 'Plano de Estudos',
    icon: '📚',
    tasks: [
      'Revisar anotações da aula anterior',
      'Ler o capítulo 5 do livro de referência',
      'Resolver a lista de exercícios',
      'Fazer um resumo dos tópicos estudados',
      'Preparar flashcards para memorização',
    ],
  },
  {
    id: 'workout_routine',
    name: 'Rotina de Treino',
    icon: '💪',
    tasks: [
      'Aquecimento: 10 minutos de cardio leve',
      'Agachamento: 3 séries de 12 repetições',
      'Supino: 3 séries de 10 repetições',
      'Remada: 3 séries de 10 repetições',
      'Alongamento final',
    ],
  },
  {
    id: 'meeting_agenda',
    name: 'Pauta da Reunião',
    icon: '👥',
    tasks: [
      'Abertura e boas-vindas',
      'Revisão dos resultados do último trimestre',
      'Discussão sobre o novo projeto X',
      'Brainstorm de ideias para o próximo trimestre',
      'Definição dos próximos passos e responsáveis',
    ],
  },
  {
    id: 'trip_planning',
    name: 'Planejamento de Viagem',
    icon: '✈️',
    tasks: [
      'Comprar passagens aéreas',
      'Reservar acomodação',
      'Montar roteiro de passeios',
      'Verificar documentação necessária',
      'Fazer as malas',
    ],
  },
  {
    id: 'book_watchlist',
    name: 'Livros para Ler',
    icon: '📖',
    tasks: [
      'Duna - Frank Herbert',
      'O Guia do Mochileiro das Galáxias - Douglas Adams',
      'China, socialismo do século XXI - Elias Jabbour',
      'Cem Anos de Solidão - Gabriel García Márquez',
      'O Senhor dos Anéis - J.R.R. Tolkien',
    ],
  },
  {
    id: 'home_chores',
    name: 'Tarefas de Casa',
    icon: '🏠',
    tasks: [
      'Lavar a louça',
      'Limpar o chão da cozinha',
      'Trocar a roupa de cama',
      'Lavar roupas',
      'Tirar o lixo',
    ],
  },
];