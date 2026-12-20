import { useStore } from '@nanostores/react';
import { useEffect, useMemo } from 'react';
import { ReferenceList } from '@/components/ReferenceList';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatRangeLabel, type RangePick } from '@/data/range-table';
import type { EncounterCheckOutcome, EncounterTable } from '@/data/types';
import { createEncounterStore } from '@/stores/encounter-store';

interface Props {
  table: EncounterTable;
}

const outcomeTone: Record<EncounterCheckOutcome, string> = {
  encounter: 'text-secondary',
  omen: 'text-warning',
  clear: 'text-text-muted',
};

export function EncounterGenerator({ table }: Props) {
  // useMemo гарантирует, что стор создаётся один раз на жизнь компонента.
  const store = useMemo(() => createEncounterStore(table), [table]);
  const check = useStore(store.$check);
  const reaction = useStore(store.$reaction);

  // Первый автоматический бросок на клиенте — не в store-init, иначе SSR-снепшот
  // и клиент разойдутся и hydration сломается.
  useEffect(() => {
    if (store.$check.get() === null) store.rollCheck();

    if (store.$reaction.get() === null) store.rollReaction();
  }, [store]);

  return (
    <div className="flex flex-col gap-12">
      <CheckSection table={table} roll={check} onRoll={store.rollCheck} />
      <ReactionSection table={table} roll={reaction} onRoll={store.rollReaction} />
    </div>
  );
}

interface SectionProps {
  table: EncounterTable;
  roll: RangePick | null;
  onRoll: () => void;
}

function CheckSection({ table, roll, onRoll }: SectionProps) {
  const rows = table.check.rows;
  const row = roll ? rows[roll.rowIndex] : null;
  const loading = !row;

  return (
    <section className="flex flex-col gap-6">
      <h2 className="font-display text-2xl text-text">Проверка столкновения</h2>
      <Button size="lg" onClick={onRoll} data-testid="check-roll-button">
        Проверить (d6)
      </Button>

      <Card aria-live="polite" aria-atomic="true" data-testid="check-result-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-text-muted">
              Проверка
            </span>
            <span className="font-mono text-xs text-text-muted">
              d6 = <Skeleton loading={loading}>{roll ? roll.sum : 0}</Skeleton>
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div
            className="flex flex-col gap-2"
            data-testid="check-result"
            data-outcome={row?.outcome}
          >
            <p
              className={`font-display text-3xl ${row ? outcomeTone[row.outcome] : 'text-text-muted'}`}
            >
              <Skeleton loading={loading}>{row ? row.ru : 'Проверка'}</Skeleton>
            </p>
            <p className="text-sm text-text-muted">
              <Skeleton loading={loading}>
                {row ? row.hint : 'Бросаем кубик столкновения этой зоны…'}
              </Skeleton>
            </p>
          </div>
        </CardContent>
      </Card>

      <ReferenceList
        title="Исходы · d6"
        testId="check-reference"
        rows={rows}
        hitIndex={roll ? roll.rowIndex : null}
        label={formatRangeLabel}
      >
        {(referenceRow) => (
          <>
            <span className="font-semibold text-text">{referenceRow.ru}.</span> {referenceRow.hint}
          </>
        )}
      </ReferenceList>
    </section>
  );
}

function ReactionSection({ table, roll, onRoll }: SectionProps) {
  const rows = table.reactions.rows;
  const row = roll ? rows[roll.rowIndex] : null;
  const loading = !row;

  return (
    <section className="flex flex-col gap-6">
      <h2 className="font-display text-2xl text-text">Реакция</h2>
      <Button size="lg" onClick={onRoll} data-testid="reaction-roll-button">
        Бросить реакцию (2d6)
      </Button>

      <Card aria-live="polite" aria-atomic="true" data-testid="reaction-result-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-text-muted">
              Реакция
            </span>
            <span className="font-mono text-xs text-text-muted">
              2d6 = <Skeleton loading={loading}>{roll ? roll.sum : 0}</Skeleton>
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-1" data-testid="reaction-result">
            <p className="font-display text-3xl">
              <Skeleton loading={loading}>{row ? row.ru : 'Реакция'}</Skeleton>
            </p>
            <p className="text-sm italic text-text-muted">
              <Skeleton loading={loading}>
                <em>{row ? row.question : 'Как существо относится к мышам?'}</em>
              </Skeleton>
            </p>
          </div>
        </CardContent>
      </Card>

      <ReferenceList
        title="Отношение · 2d6"
        testId="reaction-reference"
        rows={rows}
        hitIndex={roll ? roll.rowIndex : null}
        label={formatRangeLabel}
      >
        {(referenceRow) => (
          <>
            <span className="font-semibold text-text">{referenceRow.ru}.</span>{' '}
            <span className="italic">{referenceRow.question}</span>
          </>
        )}
      </ReferenceList>
    </section>
  );
}
