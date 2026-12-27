# Search engines and AI assistants

People ask Google, and more and more they ask an assistant. Both need the same thing: plain, true sentences in the HTML.

| What | Where |
| --- | --- |
| A page per project, with its own title, description and address | `src/app/work/[slug]` |
| Who Parth is, as structured data (person, site, list of work) | `src/lib/schema.ts` |
| The list of pages | `/sitemap.xml` |
| Permission to read, for everyone | `/robots.txt` |
| The whole site in plain text for assistants | `/llms.txt` |
| The picture shown when a link is shared | `src/app/opengraph-image.jpg` |
| Links from the first site lead to the right place | `next.config.ts` |

Everything is made from `src/data/projects.ts` and `content/`, so one fix reaches all of them. Structured data may only say what a page or the resume also says.

`npm run check:pages` tests all of this.
