import type { Dish, SiteContent } from './contentSchema';
export type { Page, Dish, Note, StudentPhoto, SiteSettings, SiteContent } from './contentSchema';

export function sortedDishes(dishes: Dish[], status: Dish['status']) {
  return dishes.filter(dish => dish.status === status).sort((a, b) => status === 'past' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date));
}
export function semesterForDate(date: string) {
  const term = Number(date.slice(5, 7)) <= 6 ? 'SP' : 'FA';
  return `${term}${date.slice(0, 4)}`;
}

// Preserve the incoming dish order, so past archives and upcoming menus sort independently.
export function groupDishesBySemester(dishes: Dish[], startDate: string) {
  const semesters = new Map<string, Dish[]>();
  for (const dish of dishes) {
    if (dish.date < startDate) continue;
    const semester = semesterForDate(dish.date);
    const entries = semesters.get(semester);
    if (entries) entries.push(dish);
    else semesters.set(semester, [dish]);
  }
  return semesters;
}
export function formatDate(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
export function routesFor(content: SiteContent) {
  return ['/', ...Object.keys(content.pages).filter(id => !['home', '404', 'submit', 'instagram', 'notes'].includes(id) && !content.pages[id].externalUrl).map(id => `/${id}/`), '/notes/', ...content.notes.map(note => `/notes/${note.id}/`), ...content.dishes.map(dish => `/dishes/${dish.id}/`)];
}
