import { useStore } from '@nanostores/react';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Label } from 'react-aria-components';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { choices, languages } from '@/data/announcement/config';
import { createAnnouncementStore } from '@/stores/announcement-store';

const control =
  'mbs-1 block min-h-11 w-full min-w-0 rounded-lg border border-border bg-surface-elevated px-3 py-2 text-text';

const pair = 'flex gap-4';

const heading = 'font-display text-2xl text-text';

export default function AnnouncementGenerator() {
  const article = useRef<HTMLElement>(null);
  const store = useMemo(createAnnouncementStore, []);
  const draft = useStore(store.$draft);
  const post = useStore(store.$post);
  const storageError = useStore(store.$storageError);
  const [preview, setPreview] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => store.restore(), [store]);
  useEffect(() => setNotice(''), [draft]);

  async function copy() {
    if (post.error) {
      setNotice(post.error);

      return;
    }

    try {
      if (!article.current) return;

      const item = new ClipboardItem({
        'text/html': new Blob([article.current.innerHTML], { type: 'text/html' }),
        'text/plain': new Blob([post.text], { type: 'text/plain' }),
      });

      await navigator.clipboard.write([item]);
      setNotice('Анонс скопирован');
    } catch {
      setPreview(true);
      setNotice('Не удалось скопировать. Выделите текст анонса и скопируйте его вручную.');
    }
  }

  function select(key: keyof typeof choices) {
    const { label, options } = choices[key];

    return (
      <Select
        className="min-w-0"
        value={draft[key]}
        onChange={(value) => {
          const selected = options.find((option) => option === value);

          if (selected) store.update({ [key]: selected });
        }}
      >
        <Label>{label}</Label>
        <SelectTrigger className="mbs-1">
          <SelectValue>{draft[key]}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  return (
    <div className="grid items-start gap-6 lg:flex">
      <div className="flex gap-2 lg:hidden">
        <Button
          className="flex-1"
          variant={preview ? 'outline' : 'secondary'}
          aria-pressed={!preview}
          onPress={() => setPreview(false)}
        >
          Форма
        </Button>
        <Button
          className="flex-1"
          variant={preview ? 'secondary' : 'outline'}
          aria-pressed={preview}
          onPress={() => setPreview(true)}
        >
          Анонс
        </Button>
      </div>
      <div className={preview ? 'hidden min-w-0 flex-1 lg:block' : 'min-w-0 flex-1'}>
        <div className="pbe-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className={heading}>Об игре</h2>
          <Button
            variant="outline"
            onPress={() => {
              if (
                window.confirm(
                  'Очистить название, дату, описание и занятые места? Остальные условия сохранятся.',
                )
              )
                store.newGame();
            }}
          >
            Начать новый анонс
          </Button>
        </div>
        <div className="grid gap-4 text-sm">
          <label>
            Название игры
            <input
              className={control}
              value={draft.title}
              placeholder="«Гробница Змеиных Королей»"
              onChange={(e) => store.update({ title: e.target.value })}
            />
          </label>
          <div className={pair}>
            <label className="min-w-0 flex-1">
              Дата
              <input
                className={control}
                type="date"
                value={draft.date}
                onChange={(e) => store.update({ date: e.target.value })}
              />
            </label>
            <label className="min-w-0 flex-1">
              Время
              <input
                className={control}
                type="time"
                value={draft.time}
                onChange={(e) => store.update({ time: e.target.value })}
              />
            </label>
          </div>
          <label>
            Описание
            <textarea
              className={control}
              rows={7}
              value={draft.description}
              onChange={(e) => store.update({ description: e.target.value })}
            />
          </label>
          <div className={pair}>
            <label className="min-w-0 flex-1">
              Всего игроков
              <input
                className={control}
                type="number"
                min="1"
                value={draft.players}
                onChange={(e) => store.update({ players: e.target.value })}
              />
            </label>
            <label className="min-w-0 flex-1">
              Занято мест
              <input
                className={control}
                type="number"
                min="0"
                max={draft.players}
                value={draft.taken}
                onChange={(e) => store.update({ taken: e.target.value })}
              />
            </label>
          </div>
        </div>
        <details className="mbs-4 border-bs border-border py-2" open>
          <summary className={heading + ' cursor-pointer py-2'}>Условия игры</summary>
          <div className="grid gap-4 py-4 text-sm sm:grid-cols-2">
            <label className="min-w-0">
              Игровая система
              <input
                className={control}
                value={draft.system}
                onChange={(e) => store.update({ system: e.target.value })}
              />
            </label>
            {select('format')}
            {select('duration')}
            {select('location')}
            {select('price')}
            {select('experience')}
          </div>
          <div className="grid gap-4 text-sm">
            <fieldset>
              <legend>Язык игры</legend>
              <div className="flex flex-wrap gap-4">
                {languages.map((lang) => (
                  <label key={lang} className="flex min-h-11 items-center gap-2">
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={draft.languages.includes(lang)}
                      onChange={(e) =>
                        store.update({
                          languages: languages.filter((item) =>
                            item === lang ? e.target.checked : draft.languages.includes(item),
                          ),
                        })
                      }
                    />
                    {lang}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </details>
      </div>
      <div className="sticky bottom-0 min-w-0 flex-1 bg-surface py-2 lg:top-4 lg:bottom-auto">
        <Card className={preview ? '' : 'hidden lg:flex'}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-be border-border px-4 pbe-2">
            <h2 className={heading}>Анонс в Telegram</h2>
            <span className="font-mono text-xs text-text-muted">{post.length} / 4096</span>
          </div>
          <article
            ref={article}
            aria-label="Текст анонса"
            className="max-h-[60dvh] overflow-auto px-4 text-base leading-tight whitespace-pre-wrap wrap-anywhere"
          >
            {post.parts.map(({ text, style }, index) => {
              if (style === 'bold') return <strong key={index}>{text}</strong>;

              if (style === 'italic') return <em key={index}>{text}</em>;

              if (style === 'boldItalic')
                return (
                  <strong key={index}>
                    <em>{text}</em>
                  </strong>
                );

              return (
                <Fragment key={index}>
                  {text.split('\n').map((line, i) => (
                    <Fragment key={i}>
                      {i > 0 && <br />}
                      {line}
                    </Fragment>
                  ))}
                </Fragment>
              );
            })}
          </article>
        </Card>
        <div className="mbs-3 grid gap-2 text-sm">
          {storageError && (
            <p role="alert" className="text-danger">
              Хранилище недоступно. Скопируйте текст перед закрытием страницы.
            </p>
          )}
          {post.length > 1024 && (
            <p className="text-danger">
              {post.length > 4096
                ? 'Сократите анонс до 4096 символов.'
                : 'Анонс длиннее стандартной подписи к фото (1024 символа). Отправьте его отдельным сообщением.'}
            </p>
          )}
          <p role="status">{notice}</p>
          <Button size="lg" onPress={copy}>
            Скопировать анонс
          </Button>
        </div>
      </div>
    </div>
  );
}
