# FDSC 2300 — Culinary + Science

React + TypeScript (TSX), Vite, and Markdown. The site keeps the culinary-magazine design, mobile diagonal cover, layered scroll parallax, semester filters, and student-work carousels.

## Run

Use Node.js 22.12 or newer; `.nvmrc` selects Node 24.

```sh
npm ci --cache /tmp/fdsc2300-npm-cache
npm run dev
```

The development server listens on port 3000. Run these commands from the repository root.

```sh
npm run check        # TypeScript, frontmatter, routes, and image references
npm test             # Markdown and archive behavior tests
npm run build        # Production React app and direct-entry route files
npm run preview      # Serve the production build
npm run preview:file # Build a single offline browser preview: preview.html
```

Download/open `preview.html` in a browser to review the complete site without a server. It contains React, Markdown content, images, and local fonts; navigation uses URL hashes in this offline file. Rebuild it after edits. Deploy `dist/` for the production website with clean URLs. Generated route folders support direct entry on static hosting; configure unknown paths to use `404.html` or the SPA fallback.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` tests, builds, and deploys this site on pushes to `main`. In the repository's **Settings → Pages**, the source must be **GitHub Actions**. It can also be run manually from the Actions tab.

The workflow obtains the site's base path from GitHub Pages so images, fonts, and React navigation work at `https://syntonos.github.io/FDSC2300/`. Markdown links and image paths remain `/notes/...`, `/dishes/...`, and `/images/...`; the application adds the deployment prefix automatically. Files in `dist/` include each known route for direct visits and refreshes.

To test the project-path production build locally:

```sh
SITE_BASE_PATH=/FDSC2300/ npm run build
SITE_BASE_PATH=/FDSC2300/ npm run preview
```

Open `/FDSC2300/` on the preview server. The default local build still uses `/`.

## Organization

```text
content/
  pages/                  # Home, resources, archive/menu labels, link destinations
  dishes/2026/            # One Markdown file per dish, grouped by year
  notes/                  # Class notes, ordered by their frontmatter
  settings/site.md        # Course identity, address, contacts
public/
  images/
    brand/                # Official Cornell identity asset
    pages/home/           # About collage photography
    dishes/<year>/<dish>/cover.jpg
    student-work/<year>/<dish>/
    notes/<topic>/
    library/              # Reusable reference photographs
  fonts/                  # Local fonts and licenses
src/
  components/layout/      # Sliding navigation and shared page layout
  components/dishes/      # Dish cards, archive, student-work carousel
  components/ui/          # Markdown, images, and small controls
  pages/                  # React TSX page components
  hooks/                  # Metadata and scroll/parallax effects
  lib/                    # Typed Markdown loading, schemas, asset helpers
  styles/                 # Site, component, and cardstock styles
scripts/                  # Content validation, route generation, offline preview
templates/                # Copyable Markdown starters
```

## Edit or add content

The YAML between the opening and closing `---` lines controls titles, dates, images, and other fields. Write page content below the closing delimiter in Markdown. Keep filenames lowercase and use hyphens between words.

| To change | Edit |
| --- | --- |
| Cover and About copy, photos, divider words, and home-page links | `content/pages/home.md` |
| Mise en Place resources or archive introductions | `content/pages/mise-en-place.md`, `menu.md`, or `past-dishes.md` |
| Sidebar and footer link labels and order | `navigation` in `content/settings/site.md` |
| Tab title, favicon, header logos, and contacts | `content/settings/site.md` |
| Shared labels such as Technique and Student demo | `labels` in `content/settings/site.md` |
| Class notes | Copy `templates/note.md` into `content/notes/` |
| Dish archive or Menu entries | Copy `templates/dish.md` into `content/dishes/<year>/` |
| A new standalone page | Copy `templates/page.md` into `content/pages/` |

For example, copy the page template to `content/pages/lab-guidelines.md`. The site generates `/lab-guidelines/`. To add it to both the sidebar and footer, insert this line in the `navigation` list in `content/settings/site.md`:

```yaml
  - { page: lab-guidelines, label: lab guidelines }
```

Use the filename without `.md` for `page`. To add an external destination, put its HTTPS URL in the page file’s `externalUrl` field and add the file to `navigation`. This creates a direct link. Submit and Instagram already use this pattern with placeholder URLs.

Run `npm run check` after editing files, then open the site with `npm run dev`. To publish, commit the Markdown and any new image files together and push them to `main`.

## Add a dish

Copy `templates/dish.md` into `content/dishes/<year>/<dish-name>.md`, then update its frontmatter and body. Files are discovered automatically; no route or navigation code needs editing.

```yaml
title: Citrus tart
date: '2026-04-16'
status: past
image: /images/dishes/pastry/citrus-tart/cover.jpg
imageAlt: A citrus tart with a golden crust.
description: Citrus curd in a crisp pastry shell.
technique: Custards & coagulation
skills: [Protein Coagulation, Temperature Control, Pastry]
duration: 90 minutes + cooling
ingredients: [Pastry shell, Citrus juice and zest, Eggs, Sugar, Butter]
team: FDSC 2300 kitchen
```

Use `past` or `upcoming` for `status`. The date determines sorting and semester grouping (SP for January–June, FA for July–December). Menu and Past Dishes start at the `archiveStartDate` in `content/settings/site.md`, currently SP2026. Skills appear beneath dish titles, separated by dots. If omitted, the technique provides fallback labels.

The optional `ingredients` list appears below **Expected time** on the dish page. Each entry can include a quantity, such as `200 g flour`; edit these entries to match the assigned recipe.

The opening image is food-only. For an image with an unwanted decorative edge, optional `imageInset` crops a percentage from its edges without changing the source file (the salmon cover uses `5`).

### Student demo

The **Student demo** carousel appears after a past dish’s notes and before **More dishes**. Add actual photographs and credits with an optional `gallery` array:

```yaml
gallery:
  - image: /images/student-work/2026/citrus-tart/team-01.jpg
    student: Student or team name
    caption: Lemon curd with a hand-shaped pastry shell.
    alt: A finished citrus tart on a white plate.
```

Each image retains its name/team credit and caption. With no student photos, the site shows a clearly marked placeholder. Controls appear for two or more photos; keyboard and horizontal touch swipes work without blocking vertical scrolling. There is no autoplay.

## Add notes

Copy `templates/note.md` into `content/notes/`. Set `title`, `description`, and optional numeric `order`, then write the note in Markdown. Notes appear automatically at `/notes/` and receive a detail page. Link them from Mise en place or another note with `/notes/<filename>/`. Store note photographs in `public/images/notes/<topic>/` and reference them normally in Markdown.

## Assets and sample content

See [Image organization](public/images/README.md) for folder names, Markdown examples, alt text, and credit instructions. `npm run check` validates local image references before a build. CSS controls layout, typography, and textures independently of the Markdown content.

The included dishes, dates, reference photographs, and notes are demonstration material, not an official class record or schedule. No reference images are represented as student work. Replace examples with course content and images you have permission to publish.
