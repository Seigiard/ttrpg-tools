import { atom, computed } from 'nanostores';
import { defaults } from '@/data/announcement/config';
import { announcement, draftSchema, type Draft } from '@/data/announcement/format';

const storageKey = 'announcement-draft-v1';

export function createAnnouncementStore() {
  const $draft = atom<Draft>(defaults);
  const $post = computed($draft, announcement);
  const $storageError = atom(false);

  function restore() {
    try {
      const raw = localStorage.getItem(storageKey);

      if (!raw) return;
      const parsed = draftSchema.safeParse(JSON.parse(raw));

      if (!parsed.success) return;
      $draft.set(parsed.data);
    } catch {
      $storageError.set(true);
    }
  }

  function update(fields: Partial<Draft>) {
    const next = { ...$draft.get(), ...fields };
    $draft.set(next);

    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      $storageError.set(false);
    } catch {
      $storageError.set(true);
    }
  }

  function newGame() {
    update({ title: '', date: '', description: '', taken: '0' });
  }

  return { $draft, $post, $storageError, update, restore, newGame };
}
