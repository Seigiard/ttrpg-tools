import { afterEach, expect, test } from 'bun:test';
import { mockLocalStorage } from '@/test-utils/mock-local-storage';
import { createAnnouncementStore } from './announcement-store';

afterEach(() => localStorage.clear());

test('formats a Sunday and the last open seat in a Telegram post', () => {
  // #given
  const store = createAnnouncementStore();
  store.update({
    title: '🔥 Маяк',
    date: '2027-01-03',
    dateFormat: 'ДД.ММ.ГГГГ, день недели',
    players: '7',
    taken: '6',
    description: 'Туман.\n\nГаснет свет.',
  });

  // #when
  const lines = store.$post.get().text.split('\n');

  // #then
  expect([lines[0], lines[3], ...lines.slice(-7)]).toEqual([
    '🔥 Маяк',
    '📆Дата: 03.01.2027, вс',
    '🫂Игроков: 7',
    '🟡Свободные места: 1/7',
    '',
    'Описание:',
    'Туман.',
    '',
    'Гаснет свет.',
  ]);
});

test('restores unfinished prose even with no title, date or seat count', () => {
  // #given
  const storage = mockLocalStorage();

  try {
    createAnnouncementStore().update({ description: 'Тропа к маяку…', players: '' });

    // #when
    const reopened = createAnnouncementStore();
    reopened.restore();

    // #then
    expect(reopened.$draft.get().description).toBe('Тропа к маяку…');
  } finally {
    storage.restore();
  }
});
