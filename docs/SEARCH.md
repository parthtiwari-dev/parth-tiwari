# Search engines and AI assistants

People ask Google, and more and more they ask an assistant. Both need the same thing: plain, true sentences in the HTML.

| What                                                                         | Where                         |
| ---------------------------------------------------------------------------- | ----------------------------- |
| A page per project, with its own title, description and address              | `src/app/work/[slug]`         |
| Who Parth is, in plain words: roles, experience, education, common questions | `src/app/about`               |
| Who Parth is, as structured data (person, site, list of work)                | `src/lib/schema.ts`           |
| The list of pages                                                            | `/sitemap.xml`                |
| Permission to read, for everyone                                             | `/robots.txt`                 |
| The whole site in plain text for assistants                                  | `/llms.txt`                   |
| The picture shown when a link is shared                                      | `src/app/opengraph-image.jpg` |
| Links from the first site lead to the right place                            | `next.config.ts`              |

Everything is made from `src/data/projects.ts` and `content/`, so one fix reaches all of them. Structured data may only say what a page or the resume also says.

`npm run check:pages` tests all of this.

## Telling the search engines

- **Google:** the domain is verified in Search Console. Submit `sitemap.xml` there once, and ask for a new visit of a page after a big change ("Request indexing").
- **Bing and the assistants that use it:** IndexNow. The key is the `.txt` file with the long name in `public/`. `npm run tell` sends the list of pages.
- **What code cannot do:** the domain is from 27 December 2026, and other people with the same name have older sites. Links from other sites and time decide the rest.
