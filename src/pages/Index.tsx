import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";

const Index = () => {
  // A lógica de fetch de dados foi centralizada no TaskListProvider
  // e é acionada automaticamente com base no estado de autenticação do usuário.
  // Não é mais necessário acioná-la aqui.
  return <PomodoroApp />;
};

export default Index;