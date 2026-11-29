import { parse } from 'yaml';
import { z } from 'zod';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}, 'Use a valid YYYY-MM-DD date');
const image = z.string().startsWith('/images/');
const httpsUrl = z.string().url().startsWith('https://');
const localHref = z.string().regex(/^\/(?!\/)/);

export const pageSchema = z.object({
  title: z.string().min(1), description: z.string(), subtitle: z.string().optional(),
  heroFirst: z.string().optional(), heroSecond: z.string().optional(),
  heroEyebrow: z.string().optional(), heroImage: image.optional(), heroImageAlt: z.string().optional(),
  resourcesLabel: z.string().default("Class resources"), featuredLinkLabel: z.string().default("View all"), menuLinkLabel: z.string().default("View menu"),
  resourcesHref: localHref.default('/mise-en-place/'),
  featuredLinkHref: localHref.default('/past-dishes/'),
  menuLinkHref: localHref.default('/menu/'),
  aboutImage: image.optional(), aboutImageAlt: z.string().optional(),
  introTitle: z.string().optional(), featuredTitle: z.string().optional(),
  nextTitle: z.string().optional(), scrollLabel: z.string().optional(),
  dividerWords: z.array(z.string()).optional(), externalUrl: httpsUrl.optional(),
});
export const studentPhotoSchema = z.object({
  image, student: z.string().min(1), caption: z.string().optional(), alt: z.string().optional(),
});
export const dishSchema = z.object({
  title: z.string().min(1), date, status: z.enum(['past', 'upcoming']),
  image, imageAlt: z.string().min(1),
  imageInset: z.number().min(0).max(20).default(0), description: z.string(),
  technique: z.string(), skills: z.array(z.string().min(1)).default([]),
  gallery: z.array(studentPhotoSchema).default([]), duration: z.string(), team: z.string(),
  ingredients: z.array(z.string().min(1)).default([]),
});
export const noteSchema = z.object({
  title: z.string().min(1), description: z.string(),
  order: z.number().default(0), updated: date.optional(),
});
export const settingsSchema = z.object({
  institution: z.string(), course: z.string(), subtitle: z.string(),
  tabTitle: z.string().min(1).optional(),
  favicon: image.or(httpsUrl).default('https://www.google.com/s2/favicons?domain=cals.cornell.edu&sz=64'),
  calsLogo: image.or(httpsUrl).default('https://cals.cornell.edu/sites/default/files/2019-08/horizontal-wordmark_color-web.png'),
  calsLogoAlt: z.string().default('Cornell CALS'),
  calsMobileWordmarkFraction: z.number().gt(0).max(1).default(.6),
  universityLogo: image.default('/images/brand/cornell-university-white.svg'),
  universityUrl: httpsUrl.default('https://www.cornell.edu/'),
  navigation: z.array(z.object({ page: z.string(), label: z.string().min(1) })).default([
    { page: 'mise-en-place', label: 'mise en place' },
    { page: 'past-dishes', label: 'past dishes' },
    { page: 'menu', label: 'menu' },
    { page: 'submit', label: 'submit' },
    { page: 'instagram', label: 'instagram' },
  ]),
  labels: z.object({
    contact: z.string().default('contact'),
    home: z.string().default('Home'),
    viewAll: z.string().default('View all'),
    allYears: z.string().default('All years'),
    noDishes: z.string().default('No dishes found.'),
    resetFilters: z.string().default('Reset filters'),
    dishSingular: z.string().default('dish'),
    dishPlural: z.string().default('dishes'),
    technique: z.string().default('Technique'),
    expectedTime: z.string().default('Expected time'),
    ingredients: z.string().default('Ingredients'),
    studentDemo: z.string().default('Student demo.'),
    photosComingSoon: z.string().default('Photos coming soon.'),
    moreDishes: z.string().default('More dishes.'),
  }).default({}),
  address: z.array(z.string()),
  contacts: z.array(z.object({ name: z.string(), email: z.string().email() })).default([]),
});
export type Entry<T> = T & { id: string; body: string };
export type Page = Entry<z.infer<typeof pageSchema>>;
export type Dish = Entry<z.infer<typeof dishSchema>>;
export type Note = Entry<z.infer<typeof noteSchema>>;
export type StudentPhoto = z.infer<typeof studentPhotoSchema>;
export type SiteSettings = z.infer<typeof settingsSchema>;
export interface SiteContent { pages: Record<string, Page>; dishes: Dish[]; notes: Note[]; settings: SiteSettings; }

export function parseMarkdown<T extends z.ZodTypeAny>(raw: string, schema: T, source: string): { data: z.infer<T>; body: string } {
  const match = raw.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);
  if (!match) throw new Error(`${source}: Markdown must begin with YAML frontmatter`);
  try { return { data: schema.parse(parse(match[1])), body: match[2].trim() }; }
  catch (error) { throw new Error(`${source}: ${error instanceof Error ? error.message : String(error)}`); }
}

export function collectEntries<T extends z.ZodTypeAny>(files: Record<string, string>, schema: T, collection: string): Entry<z.infer<T>>[] {
  const seen = new Set<string>();
  return Object.entries(files).sort(([a], [b]) => a.localeCompare(b)).map(([file, raw]) => {
    const id = file.replaceAll('\\', '/').split(`content/${collection}/`).pop()!.replace(/\.md$/, '');
    if (seen.has(id)) throw new Error(`Duplicate ${collection} ID: ${id}`);
    seen.add(id);
    const { data, body } = parseMarkdown(raw, schema, file);
    return { ...data, id, body };
  });
}

export function createContent(files: Record<string, string>): SiteContent {
  const group = (name: string) => Object.fromEntries(Object.entries(files).filter(([file]) => file.replaceAll('\\', '/').includes(`content/${name}/`)));
  const pages = Object.fromEntries(collectEntries(group('pages'), pageSchema, 'pages').map(page => [page.id, page]));
  for (const required of ['home', 'mise-en-place', 'menu', 'past-dishes', 'notes', '404', 'submit', 'instagram']) {
    if (!pages[required]) throw new Error(`Missing content/pages/${required}.md`);
  }
  const settingsFile = Object.entries(group('settings')).find(([file]) => file.endsWith('/site.md'));
  if (!settingsFile) throw new Error('Missing content/settings/site.md');
  const settings = parseMarkdown(settingsFile[1], settingsSchema, settingsFile[0]).data;
  for (const id of Object.keys(pages)) {
    if (['home', 'mise-en-place', 'menu', 'past-dishes', 'notes', '404'].includes(id) && pages[id].externalUrl) {
      throw new Error(`content/pages/${id}.md: This built-in page must use a local route`);
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id === 'dishes') {
      throw new Error(`Invalid page filename: content/pages/${id}.md. Use a single lowercase slug with hyphens.`);
    }
  }
  const navPages = new Set<string>();
  for (const { page } of settings.navigation) {
    if (!Object.hasOwn(pages, page) || page === '404' || navPages.has(page)) {
      throw new Error(`content/settings/site.md: Invalid or duplicate navigation page "${page}"`);
    }
    if (['submit', 'instagram'].includes(page) && !pages[page].externalUrl) {
      throw new Error(`content/pages/${page}.md: Set externalUrl before adding it to navigation`);
    }
    navPages.add(page);
  }
  return {
    pages,
    dishes: collectEntries(group('dishes'), dishSchema, 'dishes'),
    notes: collectEntries(group('notes'), noteSchema, 'notes').sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)),
    settings,
  };
}


export { sortedDishes, filterDishes, formatDate, routesFor } from './content';
