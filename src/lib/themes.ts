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
];