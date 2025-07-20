export interface Theme {
  name: string;
  primary: string;
  secondary: string;
}

export const themes: Theme[] = [
  { name: 'Padrão', primary: '142 71% 45%', secondary: '142 71% 35%' }, // Verde Perhash
  { name: 'Oceano', primary: '205 90% 40%', secondary: '180 70% 45%' },
  { name: 'Floresta', primary: '120 40% 35%', secondary: '40 50% 40%' },
  { name: 'Pôr do Sol', primary: '25 95% 55%', secondary: '330 80% 60%' },
  { name: 'Lavanda', primary: '250 60% 55%', secondary: '230 70% 65%' },
  { name: 'Monocromático', primary: '220 10% 40%', secondary: '220 5% 60%' },
  { name: 'Rosa', primary: '340 90% 60%', secondary: '0 80% 65%' },
  { name: 'Cyberpunk', primary: '320 100% 55%', secondary: '180 100% 50%' },
  { name: 'Halloween', primary: '25 95% 55%', secondary: '270 50% 45%' },
  { name: 'Terroso', primary: '20 40% 40%', secondary: '80 25% 35%' },
  { name: 'Matte', primary: '210 20% 45%', secondary: '210 10% 60%' },
  { name: 'Pastel', primary: '340 100% 80%', secondary: '200 100% 80%' },
  { name: 'Vampiro', primary: '0 70% 50%', secondary: '0 0% 40%' },
  { name: 'Synthwave', primary: '280 90% 60%', secondary: '330 90% 65%' },
  { name: 'Profundezas', primary: '150 50% 40%', secondary: '30 30% 40%' },
  { name: 'Ártico', primary: '200 80% 60%', secondary: '210 15% 50%' },
  { name: 'Dourado', primary: '45 100% 55%', secondary: '25 80% 55%' },
];