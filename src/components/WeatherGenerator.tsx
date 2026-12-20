import { useStore } from '@nanostores/react';
import { useEffect, useMemo } from 'react';
import { referenceHitClass } from '@/components/ReferenceList';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { GeneratorOptions } from '@/components/GeneratorOptions';
import type { Season, WeatherTable } from '@/data/types';
import { formatRangeLabel, type RangePick } from '@/data/range-table';
import { createWeatherStore } from '@/stores/weather-store';

interface Props {
  table: WeatherTable;
}

export function WeatherGenerator({ table }: Props) {
  // useMemo гарантирует, что стор создаётся один раз на жизнь компонента.
  const store = useMemo(() => createWeatherStore(table), [table]);
  const season = useStore(store.$season);
  const roll = useStore(store.$roll);

  // Первый автоматический бросок на клиенте — не в store-init, иначе SSR-снепшот
  // и клиент разойдутся и hydration сломается.
  useEffect(() => {
    if (store.$roll.get() === null) {
      store.rollWeather();
    }
  }, [store]);

  return (
    <div className="flex flex-col gap-8">
      <GeneratorOptions
        label="Сезон"
        options={table.seasons}
        labels={table.seasonLabels}
        value={season}
        onChange={store.setSeason}
      />

      <Button size="lg" onClick={store.rollWeather} data-testid="roll-button">
        Бросить погоду
      </Button>

      <ResultCard table={table} season={season} roll={roll} />

      <ReferenceTable table={table} season={season} roll={roll} />
    </div>
  );
}

interface ResultCardProps {
  table: WeatherTable;
  season: Season;
  roll: RangePick | null;
}

function ResultCard({ table, season, roll }: ResultCardProps) {
  const cell = roll ? table.rows[roll.rowIndex]?.cells[season] : null;
  const loading = !cell;

  return (
    <Card aria-live="polite" aria-atomic="true" data-testid="result-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Погода · {table.seasonLabels[season]}
          </span>
          <span className="font-mono text-xs text-text-muted">
            2d6 = <Skeleton loading={loading}>{roll ? roll.sum : 0}</Skeleton>
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div
          className="flex flex-col gap-3"
          data-testid="result-weather"
          data-harsh={cell?.harsh ? 'true' : undefined}
        >
          <p className="font-display text-3xl">
            <Skeleton loading={loading}>{cell ? cell.ru : 'Погода'}</Skeleton>
          </p>
          {cell?.harsh ? (
            <p className="text-sm text-warning">
              Не подходит для путешествия. За каждую вахту в пути каждая мышь проходит спасбросок
              силы или получает карточку состояния «Изнурён».
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

interface ReferenceTableProps {
  table: WeatherTable;
  season: Season;
  roll: RangePick | null;
}

function ReferenceTable({ table, season, roll }: ReferenceTableProps) {
  const hitRow = roll ? roll.rowIndex : null;

  return (
    <section className="flex flex-col gap-3" data-testid="reference-weather">
      <h2 className="font-mono text-xs uppercase tracking-wider text-text-muted">
        Таблица погоды · 2d6
      </h2>
      <div className="overflow-x-auto">
        <table aria-label="Погода по сезонам" className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-be border-border">
              <th className="px-2 py-2 text-start font-mono text-xs font-medium uppercase tracking-wider text-text-muted">
                2d6
              </th>
              {table.seasons.map((s) => (
                <th
                  key={s}
                  data-season={s}
                  className={`px-2 py-2 text-start font-mono text-xs font-medium uppercase tracking-wider ${
                    s === season ? 'text-primary' : 'text-text-muted'
                  }`}
                >
                  {table.seasonLabels[s]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => {
              const rangeLabel = formatRangeLabel(row);
              const isHitRow = i === hitRow;

              return (
                <tr
                  key={rangeLabel}
                  data-row-index={i}
                  className="border-be border-border last:border-0"
                >
                  <th
                    scope="row"
                    className="px-2 py-1.5 text-start font-mono text-xs font-normal text-text-muted"
                  >
                    {rangeLabel}
                  </th>
                  {table.seasons.map((s) => {
                    const c = row.cells[s];
                    const isHit = isHitRow && s === season;
                    const tone = !isHit && s === season ? 'text-text' : referenceHitClass(isHit);

                    return (
                      <td
                        key={s}
                        data-season={s}
                        data-hit={isHit ? 'true' : undefined}
                        className={`px-2 py-1.5 ${c.harsh ? 'font-semibold' : ''} ${tone}`}
                      >
                        {c.ru}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-text-muted">
        <span className="font-semibold text-text">Жирным</span> — погода, не подходящая для
        путешествия.
      </p>
    </section>
  );
}
