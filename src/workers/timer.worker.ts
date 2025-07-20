let timerId: number | null = null;
let timeRemaining: number = 0;

self.onmessage = (e: MessageEvent) => {
  const { command, value } = e.data;

  if (command === 'start') {
    if (timerId) clearInterval(timerId);
    
    timeRemaining = value;
    self.postMessage({ type: 'tick', time: timeRemaining });

    timerId = self.setInterval(() => {
      timeRemaining--;
      self.postMessage({ type: 'tick', time: timeRemaining });
      if (timeRemaining <= 0) {
        if (timerId) clearInterval(timerId);
        timerId = null;
        self.postMessage({ type: 'finished' });
      }
    }, 1000);
  }

  if (command === 'pause') {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }
};