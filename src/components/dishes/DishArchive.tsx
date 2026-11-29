import { useState } from 'react';
import { groupDishesBySemester, type Dish } from '../../lib/content';
import { content } from '../../lib/siteContent';
import { DishCard } from './DishCard';

export function DishArchive({ dishes }: { dishes: Dish[] }) {
  const { labels, archiveStartDate } = content.settings;
  const [semester, setSemester] = useState('all');
  const groups = [...groupDishesBySemester(dishes, archiveStartDate)];
  const choices = [{ id: 'all', label: labels.allSemesters }, ...groups.map(([id]) => ({ id, label: id }))];
  const visible = semester === 'all' ? groups : groups.filter(([id]) => id === semester);

  return <div className="archive" data-archive>
    <div className="archive-filters">
      <div className="semester-filters" role="group" aria-label="Filter dishes by semester">
        {choices.map(({ id, label }) => <button key={id} className={semester === id ? 'active' : ''}
          aria-pressed={semester === id} onClick={() => setSemester(id)}>{label}</button>)}
      </div>
    </div>
    {visible.map(([id, entries]) => <section className="semester-section" key={id}>
      <div className="semester-heading"><h2>{id}</h2></div>
      <div className="dish-grid">{entries.map(dish => <DishCard key={dish.id} dish={dish} />)}</div>
    </section>)}
    {!visible.length && <div className="archive-empty"><p>{labels.noDishes}</p></div>}
  </div>;
}
