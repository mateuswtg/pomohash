export interface TimerSound {
  id: string;
  name: string;
  url: string;
}

export const timerSounds: TimerSound[] = [
  {
    id: 'bell',
    name: 'Sino',
    url: 'https://cdn.freesound.org/previews/220/220170_4100837-lq.mp3',
  },
  {
    id: 'chime',
    name: 'Notificação Suave',
    url: 'https://cdn.freesound.org/previews/341/341695_5121236-lq.mp3',
  },
  {
    id: 'digital',
    name: 'Alarme Digital',
    url: 'https://cdn.freesound.org/previews/399/399303_2103739-lq.mp3',
  },
  {
    id: 'birds',
    name: 'Pássaros',
    url: 'https://cdn.freesound.org/previews/173/173869_235998-lq.mp3',
  },
];