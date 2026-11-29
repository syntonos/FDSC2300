import { Link, useParams } from 'react-router-dom';
import { content } from '../lib/siteContent';
import { sortedDishes } from '../lib/content';
import { usePageMeta } from '../hooks/usePageMeta';
import { Markdown } from '../components/ui/Markdown';
import { DishArchive } from '../components/dishes/DishArchive';
import { NotFoundPage } from './NotFoundPage';

export function ContentPage() {
  const { page: id = '' } = useParams();
  const page = content.pages[id];
  if (!page || page.externalUrl || ['home', 'submit', 'instagram', '404'].includes(id)) return <NotFoundPage />;
  return <ResolvedPage id={id} />;
}
function ResolvedPage({ id }: { id: string }) {
  const page = content.pages[id];
  const archive = id === 'past-dishes' || id === 'menu';
  const upcoming = id === 'menu';
  usePageMeta(page.description);
  return <div className={`inner-page${archive ? ' archive-page' : ' resource-page'}${id === 'mise-en-place' ? ' mise-en-place-page' : ''}`}>
    <header className="page-heading"><Link className="breadcrumb" to="/">← {content.settings.labels.home}</Link><h1>{page.title}<span className="heading-period">.</span></h1>{(page.subtitle || !archive) && <p className="page-description">{page.subtitle ?? page.description}</p>}</header>
    {archive && page.body && <div className="resource-content"><Markdown>{page.body}</Markdown></div>}
    {archive ? <DishArchive key={id} dishes={sortedDishes(content.dishes, upcoming ? 'upcoming' : 'past')} /> : <div className="resource-layout"><div className="resource-content"><Markdown>{page.body}</Markdown></div></div>}
  </div>;
}
