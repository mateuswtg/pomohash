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
      { title: 'Manhã de Outono', videoId: 'f8nL5D2H4uk' },
      { title: 'Café e Chuva', videoId: 'fEVJ6g-DIyY' },
      { title: 'Pôr do Sol em Floripa', videoId: 'V-Z_b_dE7mE' },
    ],
  },
  {
    name: 'Meditação',
    tracks: [
      { title: 'Ondas Calmas', videoId: 't_i6nSNEo2c' },
      { title: 'Floresta Encantada', videoId: 'tAU1Xo9-VbY' },
      { title: 'Paz Interior', videoId: 'a5_o_tY5G-M' },
    ],
  },
  {
    name: 'Ambiente',
    tracks: [
      { title: 'Frequências de Foco', videoId: 'sjkrrmBnpGE' },
      { title: 'Som de Lareira', videoId: 'K0-G8A14g_I' },
      { title: 'Viagem Espacial', videoId: 'qYCE6rf2o2A' },
    ],
  },
];