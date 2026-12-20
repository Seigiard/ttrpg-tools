import * as z from 'zod/mini';
import { choices, languages, master } from './config';

export const draftSchema = z.object({
  title: z.string(),
  date: z.union([z.literal(''), z.iso.date()]),
  time: z.union([z.literal(''), z.iso.time({ precision: -1 })]),
  description: z.string(),
  format: z.catch(z.enum(choices.format.options), choices.format.initial),
  system: z.string(),
  location: z.catch(z.enum(choices.location.options), choices.location.initial),
  experience: z.catch(z.enum(choices.experience.options), choices.experience.initial),
  duration: z.catch(z.enum(choices.duration.options), choices.duration.initial),
  price: z.catch(z.enum(choices.price.options), choices.price.initial),
  dateFormat: z.catch(z.enum(choices.dateFormat.options), choices.dateFormat.initial),
  languages: z.array(z.enum(languages)),
  players: z.string(),
  taken: z.string(),
});

export type Draft = z.output<typeof draftSchema>;

interface Post {
  text: string;
  error: string;
  length: number;
}

export function announcement(draft: Draft): Post {
  const { title, date, time, description, players, taken } = draft;
  const total = Number(players);
  const free = total - Number(taken);

  const validSeats =
    /^\d+$/.test(players) &&
    /^\d+$/.test(taken) &&
    Number.isSafeInteger(total) &&
    total > 0 &&
    free >= 0;

  const indicator = free === 0 ? '🔴' : free === 1 ? '🟡' : '🟢';

  const details = [
    date && '📆Дата: ' + formatDate(date, draft.dateFormat),
    time && '⏰Время: ' + time,
    '⏳Длительность: ' + draft.duration,
    '📍Место: ' + draft.location,
    '👀Опыт: ' + draft.experience,
    draft.system.trim() && '🎮Игровая система: ' + draft.system.trim(),
    draft.languages.length && '🌍Язык: ' + draft.languages.join('/'),
    '🧙🏻‍♂️Мастер: ' + master,
    '💰Цена: ' + draft.price,
  ];

  const text = [
    [title.trim(), draft.format].filter(Boolean).join('\n'),
    details.filter(Boolean).join('\n'),
    validSeats && `🫂Игроков: ${total}\n${indicator}Свободные места: ${free}/${total}`,
    description.trim() && 'Описание:\n' + description.trim(),
  ]
    .filter(Boolean)
    .join('\n\n');

  const length = Array.from(text).length;

  return { text, error: validationError(draft, validSeats, length), length };
}

function validationError(draft: Draft, validSeats: boolean, length: number) {
  if (!validSeats) return 'Укажите число игроков от 1 и занятые места от 0 до числа игроков.';

  if (!draft.title.trim()) return 'Введите название игры.';

  if (!draft.date) return 'Выберите дату игры.';

  if (!draft.time) return 'Укажите время игры.';

  if (!draft.languages.length) return 'Выберите язык игры.';

  if (length > 4096) return 'Сократите анонс до 4096 символов.';

  return '';
}

function formatDate(date: string, format: Draft['dateFormat']) {
  const [year, month, day] = date.split('-');
  const short = `${day}.${month}`;

  if (format === 'ДД.ММ') return short;
  const full = `${short}.${year}`;

  if (format === 'ДД.ММ.ГГГГ') return full;
  const weekday = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][new Date(date).getUTCDay()];

  return `${full}, ${weekday}`;
}
