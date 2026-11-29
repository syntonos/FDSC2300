# Image organization

Add images under `public/images/` and omit `public` in the Markdown URL. Use lowercase, hyphenated filenames such as `team-01.jpg`. Keep the extension that matches the actual file format.

| Type | Folder or filename | Reference |
| --- | --- | --- |
| Cover and About photos | `pages/home/` | `heroImage` or `aboutImage` in `content/pages/home.md` |
| Dish cover | `dishes/<year>/<dish>/cover.jpg` | `image` in the dish Markdown |
| Student photographs | `student-work/<year>/<dish>/team-01.jpg` | `gallery[].image` in the dish Markdown |
| Note illustrations | `notes/<note-slug>/` | Inline Markdown image |
| Other page illustrations | `pages/<page-slug>/` | Inline Markdown image |
| Reusable reference photos | `library/` | Use the same path wherever the photo appears |
| Logos and favicon | `brand/` | Logo and favicon fields in `content/settings/site.md` |

For the header lockup, set `calsMobileWordmarkFraction` to the portion occupied by the left-hand wordmark. Use `1` if the file contains only the wordmark.

Existing dish photos keep their original URLs and can be reused directly. New dish images can follow the year-based folder convention above.

For an inline image, save the file as `public/images/notes/heat-transfer/pan.jpg` and write:

```markdown
![A cast-iron pan heating on a burner](/images/notes/heat-transfer/pan.jpg)
```

For a dish cover, set `image` and `imageAlt`. For a student gallery, add each photo’s `image`, `student`, and optional `caption` and `alt` in the dish’s frontmatter. Use descriptive alt text for informative photos. Record sources in [IMAGE-CREDITS.md](../IMAGE-CREDITS.md) or [BRAND-CREDITS.md](../BRAND-CREDITS.md) and publish images you have permission to use.

Run `npm run check` from the repository root to catch typos and missing local images before pushing.
