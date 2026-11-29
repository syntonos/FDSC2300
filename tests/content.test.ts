import test from 'node:test';
import assert from 'node:assert/strict';
import { createContent, dishSchema, groupDishesBySemester, parseMarkdown, semesterForDate, routesFor, sortedDishes } from '../src/lib/contentSchema';
import { readContentFiles } from '../scripts/content-files';

const files = await readContentFiles();
const site = createContent(files);
const source = files['content/dishes/2026/citrus-tart.md'];
test('Markdown retains dish metadata and body notes', () => {
  const { data, body } = parseMarkdown(source, dishSchema, 'test.md');
  assert.equal(data.title, 'Citrus tart');
  assert.equal(data.date, '2026-04-16');
  assert.ok(data.skills.includes('Protein Coagulation'));
  assert.deepEqual(data.gallery, []);
  assert.match(body, /## Science/);
});
test('impossible dates fail with the source file name', () => {
  assert.throws(() => parseMarkdown(source.replace('2026-04-16', '2026-02-31'), dishSchema, 'bad-date.md'), /bad-date\.md.*valid YYYY-MM-DD/s);
});
test('student photos require a credit', () => {
  const data = parseMarkdown(source, dishSchema, 'dish.md').data;
  assert.equal(dishSchema.safeParse({ ...data, gallery: [{ image: data.image }] }).success, false);
  assert.equal(dishSchema.safeParse({ ...data, gallery: [{ image: data.image, student: 'Example team', caption: 'A finished plate' }] }).success, true);
});
test('archives separate statuses and group sorted dates by semester starting at SP2026', () => {
  const past = sortedDishes(site.dishes, 'past');
  assert.equal(past.length, 6);
  assert.equal(sortedDishes(site.dishes, 'upcoming').length, 2);
  assert.equal(past[0].id, '2026/citrus-tart');
  const pastGroups = groupDishesBySemester(past, site.settings.archiveStartDate);
  assert.deepEqual([...pastGroups.keys()], ['SP2026']);
  assert.equal(pastGroups.get('SP2026')?.length, 2);
  const upcoming = sortedDishes(site.dishes, 'upcoming');
  assert.deepEqual([...groupDishesBySemester(upcoming, site.settings.archiveStartDate).keys()], ['FA2026', 'SP2027']);
  assert.equal(semesterForDate('2026-06-30'), 'SP2026');
  assert.equal(semesterForDate('2026-07-01'), 'FA2026');
  assert.ok(routesFor(site).includes('/dishes/2024/roast-ribs/'));
});
test('new Markdown dishes are discovered and receive routes automatically', () => {
  const added = createContent({ ...files, 'content/dishes/2028/new-dish.md': source.replace('2026-04-16', '2028-04-16') });
  assert.equal(added.dishes.length, site.dishes.length + 1);
  assert.ok(routesFor(added).includes('/dishes/2028/new-dish/'));
});
test('notes are discovered independently and linked by their IDs', () => {
  assert.equal(site.notes.length, 3);
  assert.ok(routesFor(site).includes('/notes/kitchen-essentials/'));
});

test('new pages and navigation labels come from Markdown', () => {
  const path = 'content/settings/site.md';
  const updated = createContent({
    ...files,
    [path]: files[path].replace('navigation:\n', 'navigation:\n  - { page: lab-guidelines, label: Lab guidelines }\n'),
    'content/pages/lab-guidelines.md': '---\ntitle: Lab guidelines\ndescription: A new course page.\n---\nRead this first.',
  });
  assert.equal(updated.settings.navigation[0].label, 'Lab guidelines');
  assert.equal(updated.pages['lab-guidelines'].body, 'Read this first.');
  assert.ok(routesFor(updated).includes('/lab-guidelines/'));
});
