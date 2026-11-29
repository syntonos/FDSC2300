import { Link, useParams } from 'react-router-dom';
import { content } from '../lib/siteContent';
import { formatDate, type Dish } from '../lib/content';
import { usePageMeta } from '../hooks/usePageMeta';
import { Markdown } from '../components/ui/Markdown';
import { FoodImage } from '../components/ui/FoodImage';
import { SkillLine } from '../components/ui/SkillLine';
import { DishCard } from '../components/dishes/DishCard';
import { DishGallery } from '../components/dishes/DishGallery';
import { NotFoundPage } from './NotFoundPage';

export function DishPage() {
  const { '*': id = '' } = useParams();
  const dish = content.dishes.find(entry => entry.id === id.replace(/\/$/, ''));
  return dish ? <ResolvedDish key={dish.id} dish={dish} /> : <NotFoundPage />;
}
function ResolvedDish({ dish }: { dish: Dish }) {
  usePageMeta(dish.description);
  const { labels } = content.settings;
  const back = dish.status === 'past' ? '/past-dishes/' : '/menu/';
  const related = content.dishes.filter(other => other.id !== dish.id && other.status === dish.status).slice(0, 3);
  return <>
    <article className="dish-detail"><div className="dish-detail-heading"><Link className="breadcrumb" to={back}>← {content.pages[dish.status === 'past' ? 'past-dishes' : 'menu'].title}</Link><p className="eyebrow">{formatDate(dish.date)}</p><h1>{dish.title}</h1><p>{dish.description}</p><SkillLine skills={dish.skills} technique={dish.technique} /></div>
      <div className="detail-image dish-food-hero"><FoodImage image={dish.image} alt={dish.imageAlt} inset={dish.imageInset} loading="eager" priority /></div>
      <div className="dish-story"><aside><dl><dt>{labels.technique}</dt><dd>{dish.technique}</dd><dt>{labels.expectedTime}</dt><dd>{dish.duration}</dd>{dish.ingredients.length > 0 && <><dt>{labels.ingredients}</dt><dd><ul className="dish-ingredients">{dish.ingredients.map((ingredient, index) => <li key={`${index}-${ingredient}`}>{ingredient}</li>)}</ul></dd></>}</dl></aside><Markdown>{dish.body}</Markdown></div>
    </article>
    {dish.status === 'past' && <section className="student-demo-section"><h2>{labels.studentDemo}</h2><DishGallery key={dish.id} title={dish.title} gallery={dish.gallery} placeholder={labels.photosComingSoon} /></section>}
    {related.length > 0 && <section className="related-section section-pad"><div className="section-heading"><h2>{labels.moreDishes}</h2><Link className="text-link" to={back}>{labels.viewAll} ↗</Link></div><div className="dish-grid">{related.map(other => <DishCard key={other.id} dish={other} />)}</div></section>}
  </>;
}
