import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { Header } from "@/components/layout/Header";
import { GridBackground } from "@/components/layout/GridBackground";

const Index = () => {
  return (
    <GridBackground>
      <Header />
      <PomodoroApp />
    </GridBackground>
  );
};

export default Index;