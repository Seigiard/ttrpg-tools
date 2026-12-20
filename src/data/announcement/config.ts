export const master = '@Seigiard';

export const choices = {
  format: choice('Формат', ['Ваншот', 'Мини-кампания', 'Кампания'], 'Ваншот'),
  location: choice('Место', ['Avion (shopping center)', 'Онлайн'], 'Avion (shopping center)'),
  experience: choice(
    'Опыт',
    ['не обязательно', 'не нужен — подходит для новичков', 'требуется'],
    'не обязательно',
  ),
  duration: choice('Длительность', ['~3 часа', '~4 часа', '~5 часов'], '~4 часа'),
  price: choice('Цена', ['6€ за аренду помещения', 'Бесплатно'], '6€ за аренду помещения'),
  dateFormat: choice(
    'Формат даты',
    ['ДД.ММ', 'ДД.ММ.ГГГГ', 'ДД.ММ.ГГГГ, день недели'],
    'ДД.ММ.ГГГГ, день недели',
  ),
};

export const languages = ['русский', 'украинский', 'английский'] as const;

export const defaults = {
  title: '',
  date: '',
  time: '13:00',
  description: '',
  format: choices.format.initial,
  system: 'Cairn 2e',
  location: choices.location.initial,
  experience: choices.experience.initial,
  duration: choices.duration.initial,
  price: choices.price.initial,
  dateFormat: choices.dateFormat.initial,
  languages: ['русский'] satisfies (typeof languages)[number][],
  players: '5',
  taken: '0',
};

function choice<const T extends readonly string[]>(
  label: string,
  options: T,
  initial: NoInfer<T[number]>,
) {
  return { label, options, initial };
}
