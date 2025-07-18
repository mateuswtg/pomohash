import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { Header } from "@/components/layout/Header";

const Index = () => {
  return (
    <main className="bg-background text-foreground min-h-screen w-full flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200%] h-[150%] bg-gradient-radial from-primary/20 via-secondary/10 to-transparent blur-3xl animate-pulse" style={{ animationDuration: '10s' }} />
      <Header />
      <PomodoroApp />
    </main>
  );
};

export default Index;