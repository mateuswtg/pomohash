export interface MusicTrack {
  title: string;
  videoId: string;
}

export interface MusicCategory {
  name: string;
  tracks: MusicTrack[];
}

export const musicLibrary: MusicCategory[] = [
  {
    name: 'Lofi Brasileiro',
    tracks: [
      { title: 'Manhãs de Outono', videoId: 'f8nL5D2H4uk' },
      { title: 'Noite Chuvosa em SP', videoId: 'lTRiu-s5-2E' },
      { title: 'Pôr do Sol em Floripa', videoId: 'V-Z_b_dE7mE' },
    ],
  },
  {
    name: 'Músicas Calmas',
    tracks: [
      { title: 'Música para Aliviar o Estresse', videoId: 'l7sP2e6xUas' },
      { title: 'Música de Foco Profundo', videoId: 'X3s_q-aD2vY' },
      { title: 'Piano Relaxante', videoId: '4o0rJJqsgSg' },
    ],
  },
  {
    name: 'Sons da Natureza',
    tracks: [
      { title: 'Chuva na Floresta', videoId: 'eKFTSSKCzWA' },
      { title: 'Ondas do Mar', videoId: 'f77SKdyn-1Y' },
      { title: 'Pássaros na Manhã', videoId: '3G2z_3e2j1s' },
    ],
  },
  {
    name: 'Ruído Branco',
    tracks: [
      { title: 'Ruído Branco Clássico', videoId: 'wzjA9o2VShA' },
      { title: 'Som de Ventilador', videoId: 'RA_h-T4p_L4' },
      { title: 'Som de Cabine de Avião', videoId: 'co7jS213g1s' },
    ],
  },
];