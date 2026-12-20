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
  experience: z.pipe(
    z.transform((value) => (value === 'требуется' ? 'обязателен' : value)),
    z.catch(z.enum(choices.experience.options), choices.experience.initial),
  ),
  duration: z.catch(z.enum(choices.duration.options), choices.duration.initial),
  price: z.catch(z.enum(choices.price.options), choices.price.initial),
  languages: z.array(z.enum(languages)),
  players: z.string(),
  taken: z.string(),
});

export type Draft = z.output<typeof draftSchema>;

interface Part {
  text: string;
  style?: 'bold' | 'italic' | 'boldItalic';
}

interface Post {
  parts: Part[];
  text: string;
  error: { field: keyof Draft; message: string } | null;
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

  const parts: Part[] = [];

  function add(text: string, style?: Part['style']) {
    parts.push({ text, style });
  }

  if (title.trim()) {
    add(title.trim(), 'bold');
    add('\n');
  }

  add(draft.format + '\n');

  if (date) {
    add('\n📆 Дата: ');
    add(formatDate(date), 'bold');
  }

  if (time) {
    add('\n⏰ Время: ');
    add(time, 'bold');
  }

  add('\n⏳ Длительность: ');
  add(draft.duration, 'bold');
  add('\n📍 Место: ');
  add(draft.location, 'italic');
  add('\n👀 Опыт: ' + draft.experience);

  if (draft.system.trim()) add('\n🎮 Игровая система: ' + draft.system.trim());

  if (draft.languages.length) add('\n🌍 Язык: ' + draft.languages.join('/'));
  add('\n🧙🏻‍♂️ Мастер: ' + master);
  add('\n💰 Цена: ');
  const [amount, ...note] = draft.price.split(' ');
  add(amount, 'bold');

  if (note.length) add(' ' + note.join(' '), 'boldItalic');

  if (validSeats) add(`\n\n🫂 Игроков: ${total}\n${indicator} Свободные места: ${free}/${total}`);

  if (description.trim()) {
    add('\n\n');
    add('Описание:', 'italic');
    add('\n' + description.trim());
  }

  const text = parts.map((part) => part.text).join('');
  const length = Array.from(text).length;

  return { parts, text, error: validationError(draft, validSeats, length), length };
}

function validationError(draft: Draft, validSeats: boolean, length: number): Post['error'] {
  if (!draft.title.trim()) return { field: 'title', message: 'Введите название игры.' };

  if (!draft.date) return { field: 'date', message: 'Выберите дату игры.' };

  if (!draft.time) return { field: 'time', message: 'Укажите время игры.' };

  if (!validSeats) {
    if (
      !/^\d+$/.test(draft.players) ||
      Number(draft.players) < 1 ||
      !Number.isSafeInteger(Number(draft.players))
    ) {
      return { field: 'players', message: 'Укажите число игроков от 1.' };
    }

    return { field: 'taken', message: 'Укажите занятые места от 0 до числа игроков.' };
  }

  if (!draft.languages.length) return { field: 'languages', message: 'Выберите язык игры.' };

  if (length > 4096)
    return {
      field: draft.description.trim() ? 'description' : 'title',
      message: 'Сократите анонс до 4096 символов.',
    };

  return null;
}

function formatDate(date: string) {
  const [year, month, day] = date.split('-');
  const full = `${day}.${month}.${year}`;
  const weekday = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][new Date(date).getUTCDay()];

  return `${full}, ${weekday}`;
}
