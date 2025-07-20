let timerId: number | null = null;
let timeRemaining: number = 0;
let lastTick: number = 0;

self.onmessage = (e: MessageEvent) => {
  const { command, value } = e.data;

  if (command === 'start') {
    if (timerId) clearInterval(timerId);
    
    timeRemaining = value;
    lastTick = Date.now();
    self.postMessage({ type: 'tick', time: timeRemaining });

    timerId = self.setInterval(() => {
      const now = Date.now();
      const elapsed = Math.floor((now - lastTick) / 1000);
      
      if (elapsed >= 1) {
        timeRemaining -= elapsed;
        lastTick = now;
        
        self.postMessage({ type: 'tick', time: Math.max(0, timeRemaining) });
        
        if (timeRemaining <= 0) {
          if (timerId) clearInterval(timerId);
          timerId = null;
          self.postMessage({ type: 'finished' });
        }
      }
    }, 100); // Verificação mais frequente para maior precisão
  }

  if (command === 'pause') {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  if (command === 'sync') {
    // Sincronização para corrigir drift
    if (value !== undefined) {
      timeRemaining = value;
      lastTick = Date.now();
    }
  }
};