import { Link } from 'react-router-dom';
import type { Dish } from '../../lib/content';
import { FoodImage } from '../ui/FoodImage';
import { SkillLine } from '../ui/SkillLine';

export function DishCard({ dish }: { dish: Dish }) {
  const href = `/dishes/${dish.id}/`;
  const photo = <>
    <FoodImage image={dish.image} alt={dish.imageAlt} inset={dish.imageInset} />
    <span className="image-arrow" aria-hidden="true">↗</span>
  </>;
  const date = <div className="dish-card-meta"><time dateTime={dish.date}>{dish.date.slice(0, 4)}</time></div>;
  const skills = <SkillLine skills={dish.skills} technique={dish.technique} />;

  if (dish.status === 'past') {
    return <article className="dish-card dish-card--past">
      <Link className="dish-card-link" to={href} aria-label={`Read ${dish.title}`}>
        <div className="dish-image-link">{photo}</div>
        <div className="dish-card-copy">
          {date}
          <h3>{dish.title}</h3>
          {skills}
        </div>
      </Link>
    </article>;
  }

  return <article className="dish-card">
    <Link className="dish-image-link" to={href} aria-label={`Read ${dish.title}`}>{photo}</Link>
    {date}
    <h3><Link to={href}>{dish.title}</Link></h3>
    {skills}
  </article>;
}
