/**
 * Хелперы над `WeatherTable` — тонкая обёртка над общими range-хелперами
 * (`range-table.ts`) с именами, привязанными к домену погоды.
 */

import { pickRange, type RangePick } from './range-table';
import type { WeatherTable } from './types';

export type WeatherPick = RangePick;

/**
 * Бросает таблицу погоды и возвращает `{ sum, rowIndex }`.
 *
 * @throws RangeError если таблица невалидна или сумма вне диапазонов.
 */
export function pickWeather(table: WeatherTable): WeatherPick {
  return pickRange(table.rows, table.roll);
}
