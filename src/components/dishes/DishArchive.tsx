import { useState } from 'react';
import { filterDishes, type Dish } from '../../lib/content';
import { content } from '../../lib/siteContent';
import { DishCard } from './DishCard';

export function DishArchive({ dishes, upcoming = false }: { dishes: Dish[]; upcoming?: boolean }) {
  const { labels } = content.settings;
  const [year, setYear] = useState('all');
  const years = [...new Set(dishes.map(dish => dish.date.slice(0, 4)))].sort((a, b) => upcoming ? a.localeCompare(b) : b.localeCompare(a));
  const visible = filterDishes(dishes, year);
  return <div className="archive" data-archive>
    <div className="archive-filters"><div className="year-filters" role="group" aria-label="Filter dishes by year"><button className={year === 'all' ? 'active' : ''} aria-pressed={year === 'all'} onClick={() => setYear('all')}>{labels.allYears}</button>{years.map(value => <button key={value} className={year === value ? 'active' : ''} aria-pressed={year === value} onClick={() => setYear(value)}>{value}</button>)}</div></div>
    <p className="archive-count" aria-live="polite">{visible.length} {visible.length === 1 ? labels.dishSingular : labels.dishPlural}</p>
    {years.map(value => {
      const entries = visible.filter(dish => dish.date.startsWith(value));
      return entries.length ? <section className="year-section" key={value}><div className="year-heading"><h2>{value}</h2></div><div className="dish-grid">{entries.map(dish => <DishCard key={dish.id} dish={dish} />)}</div></section> : null;
    })}
    {!visible.length && <div className="archive-empty"><p>{labels.noDishes}</p><button className="text-link" onClick={() => setYear('all')}>{labels.resetFilters} ↗</button></div>}
  </div>;
}
